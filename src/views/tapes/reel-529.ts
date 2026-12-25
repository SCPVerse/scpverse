// The tape of SCP-529: somebody on the night shift films a cat. Same Josie as on her page.
import { hush, note } from '../../audio/sound'
import { drawCat, drawShade, gait, headAt, LOAF, PER, SIT, STAND, type Pose, type Pt } from '../pages/scp529-cat'
import { slice } from '../pages/scp529-things'
import { dark, ease, fill, glow, mix, oval, poly, span, TX, type Reel, type Shot } from './kit'

const between = (a: Pose, b: Pose, k: number): Pose => Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map((q) => [q, mix(a[q], b[q], k)])) as unknown as Pose
const cat = (s: Shot, p: Pose, x: number, y: number, u: number, shade = true) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  if (shade) drawShade(g, p, 'rgb(10 8 14 / 0.4)')
  drawCat(g, { ...p, air: s.calm ? 0.5 : 0.5 + Math.sin(s.t * 2.2) * 0.5 }, { calm: s.calm })
  g.restore()
}
/** A corridor at night: one lamp far away, and the rest is guessed. */
const night = (s: Shot, y: number) => {
  const { g, w, h } = s
  fill(s, '#6d6338')
  g.fillStyle = '#51461f'
  g.fillRect(0, y - h * 0.2, w, h * 0.2)
  g.fillStyle = '#cbbd8c'
  g.fillRect(0, y - h * 0.205, w, 4)
  g.fillStyle = '#2c1c10'
  g.fillRect(0, y - 16, w, 16)
  g.fillStyle = '#8b7f5e'
  g.fillRect(0, y, w, h - y)
  glow(g, w * 0.52, h * 0.3, w * 0.52, [255, 238, 170], 0.42)
}
/** The red mark and the four corners of a cheap camera. */
const finder = ({ g, w, h, t, calm }: Shot) => {
  g.strokeStyle = 'rgb(255 255 255 / 0.75)'
  g.lineWidth = 4
  g.beginPath()
  for (const [x, y, a, b] of [[0.08, 0.1, 1, 1], [0.92, 0.1, -1, 1], [0.08, 0.72, 1, -1], [0.92, 0.72, -1, -1]]) g.moveTo(w * x + a * 46, h * y), g.lineTo(w * x, h * y), g.lineTo(w * x, h * y + b * 46)
  g.stroke()
  if (calm || t % 1.6 < 1) oval(g, '#e23b2a', w * 0.13, h * 0.16, 10)
}
/** Where she lies in the last picture, and where she ends there. */
const U = 2.05
const AT: Pt = [400, 560]
const END: Pt = [AT[0] + LOAF.ex * U, AT[1] + LOAF.ey * U]
let scene: HTMLCanvasElement | null = null

export const reel529: Reel = {
  id: '529',
  cls: 'Safe',
  route: '#/scp/529',
  ink: '#e0a62c',
  say: [
    [TX('The night shift was filming the corridor when she came in.', 'O turno da noite filmava o corredor quando ela entrou.'), TX('The other half never followed.', 'A outra metade não veio atrás.')],
    [TX('Josie is a grey cat who ends at the ribs. She is healthy.', 'Josie é uma gata cinza que acaba nas costelas. Tem saúde.'), TX('She walks about freely and likes people.', 'Ela anda solta e gosta de gente.')],
    [TX('She crouches, takes aim and jumps on the chair.', 'Ela se abaixa, mira e pula na cadeira.'), TX('She pushed off with legs that are not there.', 'O impulso veio de pernas que não existem.')],
    [TX('Somebody gave her a bit of cheese.', 'Alguém deu um pedacinho de queijo a ela.'), TX('It was not enough. That is why nobody may.', 'Não foi o bastante. Por isso é proibido.')],
  ],
  ask: TX('Take the light to where she ends', 'Leve a luz até onde ela acaba'),
  way: 'find',
  spot: [END[0] / 960, END[1] / 720],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      const y = h * 0.7
      g.save()
      if (!s.calm) g.translate(Math.sin(t * 1.3) * 5, Math.cos(t * 0.9) * 4)
      night(s, y)
      // the head first, then the ribs, and then the wall again
      const u = 1.42
      const go = ease(Math.min(1, k / 0.8)) * 0.35 + Math.min(1, k / 0.8) * 0.65
      const x = mix(w + 240, w * 0.4, go)
      const stop = span(k, 0.78, 0.9)
      const p = between(gait({ ...STAND, yaw: -0.85, gx: -0.5 }, ((w + 240 - x) / u) * PER), { ...STAND, yaw: 0.1, pitch: -0.1, earL: 0.8, earR: 0.8 }, stop)
      cat(s, p, x, y + h * 0.1, u)
      g.restore()
      finder(s)
    } else if (b === 2) {
      const y = h * 0.72
      night(s, y - 40)
      const u = 1.08
      const [cx, seat] = [w * 0.27, h * 0.555]
      // a kitchen chair
      g.fillStyle = 'rgb(10 8 14 / 0.4)'
      g.fillRect(cx - 120, y + 26, 250, 10)
      poly(g, '#7d2f22', [cx - 128, seat - 210, cx - 104, seat - 210, cx - 92, y + 30, cx - 116, y + 30])
      poly(g, '#96402e', [cx - 128, seat - 210, cx - 104, seat - 210, cx - 101, seat - 130, cx - 125, seat - 130])
      poly(g, '#642419', [cx + 92, seat, cx + 112, seat, cx + 122, y + 30, cx + 102, y + 30])
      const crouch = span(k, 0.06, 0.2)
      const fly = Math.max(0, Math.min(1, (k - 0.36) / 0.13))
      const land = span(k, 0.49, 0.6)
      const wig = s.calm || k < 0.2 || k > 0.35 ? 0 : Math.sin(t * 26)
      const low: Pose = { ...STAND, cy: -84, ey: -92, hx: -64, hy: -48, arch: 8, pupil: 1, earL: 0.9, earR: 0.9, yaw: -0.6, gy: -0.7, nx: -20, fx: 10 }
      const air: Pose = { ...STAND, cy: -150, ex: 150, ey: -84, hx: -66, hy: -58, nx: -92, ny: -104, fx: -70, fy: -122, yaw: -0.75, earL: 0.2, earR: 0.2, pupil: 1 }
      let p = between({ ...STAND, yaw: -0.7 }, low, crouch)
      p.ey += wig * 5
      p.ex += wig * 3
      if (fly > 0) p = between(low, air, Math.min(1, fly * 2.4))
      if (land > 0) p = between(air, { ...SIT, yaw: 0.1 }, land)
      const x = mix(w * 0.66, cx - 6, fly)
      const yy = mix(y + 20, seat + 4, fly) - Math.sin(fly * Math.PI) * 66
      cat(s, p, x, yy, u, fly === 0 || fly === 1)
      poly(g, '#a94a35', [cx - 122, seat + 2, cx + 122, seat + 2, cx + 114, seat + 24, cx - 114, seat + 24])
      finder(s)
    } else if (b === 3) {
      const y = h * 0.74
      fill(s, '#d9a53a')
      g.fillStyle = '#e8dcbd'
      g.fillRect(0, y - 40, w, h)
      g.fillStyle = '#7b4a24'
      g.fillRect(0, y - 58, w, 18)
      const eaten = span(k, 0.2, 0.42)
      const sad = span(k, 0.52, 0.62)
      const down: Pose = { ...STAND, cy: -112, hx: -70, hy: 50, pitch: 0.62, lid: 0.4, yaw: -0.3, mouth: s.calm ? 0.2 : 0.18 + 0.18 * Math.abs(Math.sin(t * 9)), nx: 6, fx: 34, earL: 0.8, earR: 0.8 }
      const blue: Pose = { ...SIT, pitch: 0.15, yaw: -0.12, earL: -0.55, earR: -0.6, lid: 0.22, pupil: 0.95, whisk: -0.6, gx: -0.2, gy: -0.6, mouth: k > 0.68 && k < 0.82 ? Math.sin(((k - 0.68) / 0.14) * Math.PI) * 0.7 : 0 }
      const p = between(down, blue, sad)
      // a white saucer, and very little on it
      oval(g, 'rgb(80 50 20 / 0.3)', w * 0.33, y + 60, 122, 20)
      oval(g, '#fffaf0', w * 0.33, y + 50, 116, 20)
      oval(g, '#e6dcc6', w * 0.33, y + 49, 82, 11)
      slice(g, w * 0.33, y + 44, 1 - eaten, 0, 1.3)
      cat(s, p, w * 0.45, y + 36, 1.55)
    } else {
      // she is resting in the dark, and there is a torch
      if (!scene) {
        scene = document.createElement('canvas')
        scene.width = w
        scene.height = h
        const q = { ...s, g: scene.getContext('2d')!, calm: true, t: 0 }
        fill(q, '#e4b94e')
        q.g.fillStyle = '#e2d5b2'
        q.g.fillRect(0, h * 0.7, w, h)
        q.g.fillStyle = '#7b4a24'
        q.g.fillRect(0, h * 0.7 - 16, w, 16)
        cat(q, { ...LOAF, pupil: 0.2, lid: 0.2 }, ...AT, U)
      }
      fill(s, '#0b0a10')
      const [x, y] = [s.hx * w, s.hy * h]
      const r = h * 0.27
      g.save()
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.clip()
      g.drawImage(scene, 0, 0)
      const q = g.createRadialGradient(x, y, r * 0.35, x, y, r)
      q.addColorStop(0, 'rgb(255 250 220 / 0.18)')
      q.addColorStop(0.55, 'rgb(11 10 16 / 0.1)')
      q.addColorStop(1, 'rgb(11 10 16 / 1)')
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
      g.restore()
      // on the dark part the beam simply is not there: the same black, however long one looks
      const [hx, hy] = headAt(LOAF)
      const near = Math.max(0, 1 - Math.hypot(x - END[0], y - END[1]) / 150)
      for (const e of [-1, 1]) oval(g, `rgb(190 220 110 / ${0.75 - near * 0.2})`, AT[0] + (hx - 14 + e * 25) * U, AT[1] + (hy - 3) * U, 9, 11)
    }
    if (b < 4) dark(s, w * 0.5, h * 0.45, w * 0.86, b === 3 ? 0.35 : 0.72)
  },
  hit: (b) => {
    // two feet, and room for the other two
    if (b === 0) for (let i = 0; i < 7; i++) for (const j of [0, 1]) note({ f: 122 - j * 14, to: 72, dur: 0.07, vol: 0.06, at: 0.7 + i * 0.62 + j * 0.31 }), hush({ f: 4200, q: 3, dur: 0.018, vol: 0.025, at: 0.7 + i * 0.62 + j * 0.31 })
    if (b === 2) hush({ f: 600, to: 1500, type: 'lowpass', dur: 0.3, vol: 0.09, at: 3.2 }), note({ f: 130, to: 70, dur: 0.12, vol: 0.12, at: 4.4 })
    if (b === 3) for (const [f, to, at] of [[600, 700, 5.9], [700, 430, 6.3]]) note({ f, to, dur: 0.5, vol: 0.03, type: 'triangle', attack: 0.06, at })
  },
  work: (p) => note({ f: 26 + p * 4, dur: 0.25, vol: 0.12, type: 'sawtooth', attack: 0.05 }),
}
