// The tape of SCP-527: four hours of a camera waiting for him to do something. Your part is to wait as well.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const GOLD = '#eeb13c', GOLD2 = '#c98a24', OLIVE = '#8d7a2a', PALE = '#f9df94', FIN = '#dd5a2c', INK = '#2a1c10', WOOL = '#4f7350', SKIN = '#e0a883'
const path = (g: CanvasRenderingContext2D, d: string, f = '', s = '', w = 0) => {
  const p = new Path2D(d)
  if (f) (g.fillStyle = f), g.fill(p)
  if (s) (g.strokeStyle = s), (g.lineWidth = w), (g.lineCap = 'round'), (g.lineJoin = 'round'), g.stroke(p)
}
const eye = (g: CanvasRenderingContext2D, x: number, y: number, look: number, shut: boolean) => {
  oval(g, GOLD2, x, y, 20.5)
  if (shut) return path(g, `M${x - 17} ${y + 2}Q${x} ${y + 12} ${x + 17} ${y + 2}`, '', INK, 3)
  oval(g, '#fff6dc', x, y, 17)
  oval(g, '#b4472a', x + look, y, 11)
  oval(g, INK, x + look, y, 7.5)
  oval(g, '#fff', x + look - 4, y - 4, 2.6)
}
/** His head, over the collar at (0, 112). yaw 0 faces the camera. */
const head = (g: CanvasRenderingContext2D, yaw: number, mouth: number, shut = false) => {
  const y = Math.abs(yaw)
  g.save()
  if (y < 0.45) {
    g.translate(yaw * 26, 0)
    g.scale(1 - y * 0.25, 1)
    path(g, 'M-7 -70Q-12 -116 6 -128Q15 -106 8 -70z', FIN)
    path(g, 'M0 -82Q46 -78 50 -14Q50 30 42 58Q46 84 48 112H-48Q-46 84 -42 58Q-50 30 -50 -14Q-46 -78 0 -82z', GOLD)
    path(g, 'M0 -82Q42 -78 48 -24Q28 -52 0 -52Q-28 -52 -48 -24Q-42 -78 0 -82z', OLIVE)
    path(g, 'M0 44Q26 46 30 70Q34 90 34 112H-34Q-34 90 -30 70Q-26 46 0 44z', PALE)
    eye(g, -45, -14, -1, shut)
    eye(g, 45, -14, 1, shut)
    oval(g, FIN, 0, 27, 18, 7 + mouth * 13)
    oval(g, '#5a2213', 0, 27, 12, 2 + mouth * 11)
  } else {
    g.scale(Math.sign(yaw) * y, 1)
    path(g, 'M-28 -74Q-60 -112 -92 -98Q-78 -80 -70 -48L-40 -40z', FIN)
    path(g, 'M88 4Q74 -28 44 -52Q10 -80 -26 -74Q-66 -62 -68 -8Q-68 50 -54 112H46Q44 78 52 58Q74 44 86 24z', GOLD)
    path(g, 'M66 -28Q40 -62 6 -72Q-56 -78 -66 -20Q-68 10 -65 40Q-50 -34 -8 -46Q28 -52 66 -28z', OLIVE)
    path(g, 'M84 26Q70 44 50 58Q44 78 46 112H18Q16 66 30 44Q50 34 84 26z', PALE)
    path(g, 'M20 -50Q-20 -18 -8 24Q0 52 28 58', '', GOLD2, 4)
    eye(g, 42, -12, 3, shut)
    oval(g, FIN, 82, 14, 12, 6 + mouth * 12)
    oval(g, '#5a2213', 82, 14, 7, 2 + mouth * 9)
  }
  g.restore()
}
const chest = (g: CanvasRenderingContext2D) => {
  path(g, 'M-34 96H34V150H-34z', SKIN)
  path(g, 'M-130 400Q-128 170 -96 146Q-70 118 -40 108H40Q70 118 96 146Q128 170 130 400z', WOOL)
  path(g, 'M-34 108L0 230L34 108Q0 124 -34 108z', '#f5efe0')
  path(g, 'M-36 108L0 232L36 108', '', '#3e5d40', 9)
}
const room = (s: Shot, l = 1) => {
  const { g, w, h } = s
  fill(s, `rgb(${163 * l} ${170 * l} ${220 * l})`)
  g.fillStyle = `rgb(${149 * l} ${157 * l} ${211 * l})`
  for (let i = 0; i < 9; i += 2) g.fillRect((i * w) / 9, 0, w / 9, h)
}
const him = (s: Shot, x: number, y: number, k: number, yaw: number, mouth: number, shut = false) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.fillStyle = '#b1452f'
  g.beginPath()
  g.roundRect(-170, 30, 340, 420, 80)
  g.fill()
  chest(g)
  head(g, yaw, mouth, shut)
  g.restore()
}
const table = (s: Shot, y: number) => {
  s.g.fillStyle = '#8b5a38'
  s.g.fillRect(0, y, s.w, s.h)
  s.g.fillStyle = '#6b4228'
  s.g.fillRect(0, y, s.w, s.h * 0.022)
}
const glass = (s: Shot, x: number, y: number, k: number, full: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  path(g, `M${-19 + (1 - full) * 2} ${-58 * full}H${19 - (1 - full) * 2}L16 -2H-16z`, '#5fa6c4')
  path(g, 'M-22 -72L-17 0H17L22 -72', '', '#eef6fb', 4)
  g.restore()
}
const blinks = (t: number) => t % 3.7 < 0.14

export const tape: Reel = {
  id: '527',
  cls: 'Euclid',
  route: '/scp/527',
  ink: '#e0a020',
  say: [
    [TX('A man reads the paper.', 'Um homem lê o jornal.'), TX('Wait until he lowers it.', 'Espere ele baixar.')],
    [TX('The head of a gold barb, a small fish. The body of a man.', 'Cabeça de barbo dourado, um peixe pequeno. Corpo de homem.'), TX('They looked for the rest of it.', 'Procuraram o resto.')],
    [TX('One thing was hidden on him.', 'Uma coisa estava escondida nele.'), TX('His name, on the sole of his left foot.', 'O nome dele, na sola do pé esquerdo.')],
    [TX('They asked about water, about other fish, about sea gods.', 'Perguntaram de água, de outros peixes, de deuses do mar.'), TX('He was only thirsty.', 'Ele só estava com sede.')],
  ],
  ask: TX('Wait for something to happen', 'Espere acontecer alguma coisa'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) {
      room(s)
      const down = ease((k - 0.5) * 3.4)
      him(s, w * 0.5, h * 0.42, h * 0.0021, down > 0.9 ? mix(0, 1, span(k, 0.86, 0.95)) : 0, 0, calm ? false : blinks(t))
      const z = h * 0.0021
      g.save()
      g.translate(w * 0.5, h * (0.42 + down * 0.68) + (calm ? 0 : Math.sin(t * 2) * h * 0.003))
      g.scale(z, z * (1 - down * 0.5))
      g.fillStyle = '#f7f1e1'
      g.fillRect(-205, -140, 410, 300)
      g.fillStyle = '#e4dbc2'
      g.fillRect(-1.5, -140, 3, 300)
      g.fillStyle = INK
      g.font = "900 50px 'Sofia Sans', sans-serif"
      g.textAlign = 'center'
      const [l1, l2] = s.L === 'en' ? ['NOTHING', 'TO REPORT'] : ['NADA A', 'RELATAR']
      g.font = "900 36px 'Sofia Sans', sans-serif"
      g.fillText(l1, -103, -76)
      g.fillText(l2, -103, -38)
      g.fillStyle = '#8a8478'
      for (let i = 0; i < 14; i++) for (const c of [-190, -96, 16, 110]) if (c > 0 ? i > 4 : i > 2) g.fillRect(c, -56 + i * 14, i % 4 === 3 ? 48 : 80, 5)
      g.fillStyle = '#7d7768'
      g.fillRect(16, -116, 174, 108)
      oval(g, SKIN, -205, 30, 22, 26)
      oval(g, SKIN, 205, 30, 22, 26)
      g.restore()
    } else if (b === 2) {
      // the sole, and a torch that goes over it
      room(s, 0.42)
      const z = h * 0.0021
      g.save()
      g.translate(w * 0.5, h * 0.54 + (1 - ease(k * 3)) * h * 0.3)
      g.scale(z, z)
      const toes: [number, number, number, number][] = [[-82, -128, 21, 27], [-49, -156, 21, 29], [-12, -171, 22, 31], [28, -177, 24, 34], [76, -168, 33, 42]]
      const c = calm ? 0 : span(Math.sin(t * 1.7), 0.8, 1) * 0.3
      for (const [x, y, rx, ry] of toes) oval(g, SKIN, x, y + c * 16, rx, ry * (1 - c))
      path(g, 'M-104 -92Q-96 -140 -30 -146Q70 -166 110 -118Q124 -70 92 -10Q72 40 78 96Q78 166 6 168Q-62 168 -62 98Q-62 30 -90 -28Q-104 -62 -104 -92z', SKIN)
      path(g, 'M-88 -92Q-80 -126 -26 -130Q66 -148 98 -110Q106 -78 84 -44Q20 -20 -72 -40Q-88 -66 -88 -92z', '#eebd9c')
      g.fillStyle = '#2b3f86'
      g.textAlign = 'center'
      const words: [string, number, number][] = s.L === 'en' ? [['Mr. Fish', -78, 50], ['from', -46, 27], ['Little', -12, 38], ['Misters ®', 24, 38], ['by Dr.', 54, 27], ['Wonder-', 86, 34], ['tainment', 118, 34]] : [['Sr. Peixe', -78, 50], ['dos', -46, 27], ['Pequenos', -12, 38], ['Senhores ®', 24, 36], ['do Dr.', 54, 27], ['Wonder-', 86, 34], ['tainment', 118, 34]]
      for (const [a, y, z1] of words) (g.font = `800 ${z1}px 'Sofia Sans Extra Condensed', sans-serif`), g.fillText(a, 3, y)
      g.restore()
      dark(s, w * 0.5, h * mix(0.2, 0.62, ease(k * 1.3)), h * 0.72, 0.88)
      return
    } else if (b === 3) {
      room(s, 0.92)
      // no, no, no; and then he reaches for the glass
      const no = k < 0.66 ? Math.sin(k * 40) * 0.42 * (Math.floor(k * 9) % 2 ? 0 : 1) : 0
      const drink = span(k, 0.7, 0.8) * (1 - span(k, 0.93, 0.99))
      him(s, w * 0.5, h * 0.36, h * 0.0019, calm ? 0 : no, drink * 0.7, calm ? false : blinks(t))
      table(s, h * 0.76)
      const gx = mix(w * 0.66, w * 0.5, drink)
      const gy = mix(h * 0.8, h * 0.52, drink)
      glass(s, gx, gy, h * 0.0021, 1 - span(k, 0.8, 0.92) * 0.85)
      g.save()
      if (drink > 0.02) {
        path(g, `M${w * 0.5 + h * 0.2} ${h * 0.76}L${gx + h * 0.05} ${gy - h * 0.05}`, '', WOOL, h * 0.075)
        oval(g, SKIN, gx + h * 0.045, gy - h * 0.06, h * 0.036, h * 0.042)
      }
      g.restore()
      // whoever is asking, from behind
      g.fillStyle = '#262650'
      g.beginPath()
      g.ellipse(w * 0.2, h * 1.02, h * 0.34, h * 0.36, 0, 0, 7)
      g.fill()
      oval(g, '#3a2a22', w * 0.2 + (calm ? 0 : Math.sin(t * 1.4) * h * 0.004), h * 0.56, h * 0.115, h * 0.14)
    } else {
      room(s)
      const z = h * mix(0.0021, 0.0042, ease(p))
      // at the very end: a yawn
      const yawn = span(p, 0.8, 0.93) * (1 - span(p, 0.96, 1) * 0.6)
      him(s, w * 0.5, h * mix(0.42, 0.52, ease(p)), z, calm ? 0 : Math.sin(t * 0.5) * 0.12 * (1 - p), yawn, yawn > 0.5 || (!calm && blinks(t)))
    }
    glow(g, w * 0.5, 0, h * 0.9, [255, 246, 214], 0.16)
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.45)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 3000, to: 1800, q: 0.7, dur: 0.25, vol: 0.04 })
    if (b === 2) hush({ f: 1200, to: 700, q: 0.8, dur: 0.3, vol: 0.04 })
    if (b === 3) for (let i = 0; i < 4; i++) note({ f: 300 + i * 30, to: 210, type: 'sine', dur: 0.12, vol: 0.03, at: 3.2 + i * 0.3 })
  },
  work: (p) => {
    // it builds, as if there were something to build to
    if (Math.random() < 0.07) note({ f: 55 + p * 40, to: 58 + p * 44, type: 'sine', dur: 0.7, vol: 0.05, attack: 0.25 })
  },
}
