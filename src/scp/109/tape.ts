// The tape of SCP-109: somebody at a bench trying to understand a canteen. The mouth from above, before and after a bath;
// the same water in a dish and in a patient; an okra plant, Friday after Friday. Your part is what the file asks: to close it.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { dark, ease, fill, mix, oval, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const INK = '#2b1a1c'
const ring = (g: CanvasRenderingContext2D, c: string, x: number, y: number, r: number, w: number, k = 1) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  g.ellipse(x, y, r, r * k, 0, 0, 7)
  g.stroke()
}
/** Looking straight down on it: cotton, tin, and water right up to the neck. */
const mouth = (s: Shot, z: number) => {
  const { g, w, h, t, calm } = s
  fill(s, '#b9583f')
  g.strokeStyle = '#9c4631'
  g.lineWidth = h * 0.006
  g.beginPath()
  for (let i = -6; i < 7; i++) g.moveTo(w * 0.5 + i * h * 0.24, 0), g.lineTo(w * 0.5 + i * h * 0.24, h)
  for (let i = 0; i < 5; i++) g.moveTo(0, h * (0.02 + i * 0.24)), g.lineTo(w, h * (0.02 + i * 0.24))
  g.stroke()
  g.save()
  g.translate(w * 0.5, h * 0.5)
  g.scale(z, z)
  oval(g, 'rgb(40 12 10 / .35)', 0.03, 0.04, 1.02, 0.6)
  oval(g, '#6f6a42', 0, 0, 1, 0.58)
  oval(g, '#97905e', -0.01, -0.015, 0.95, 0.53)
  g.setLineDash([0.05, 0.05])
  ring(g, '#6f6a42', 0, 0, 0.86, 0.016, 0.53)
  g.setLineDash([])
  oval(g, '#7f8a88', 0.008, 0.012, 0.37)
  oval(g, '#c3cac5', 0, 0, 0.35)
  oval(g, '#e6ebe6', -0.012, -0.012, 0.33)
  oval(g, '#5d6866', 0, 0, 0.295)
  // the water, a finger below the rim and no lower
  oval(g, '#8aa6b5', 0, 0.006, 0.28)
  oval(g, '#a4bdc9', -0.02, -0.03, 0.235)
  const q = calm ? 0 : Math.sin(t * 1.5) * 0.012
  oval(g, '#e8f1f3', -0.1 + q, -0.12, 0.07, 0.025, -0.6)
  for (let i = 0; i < 2; i++) {
    const k = calm ? 0.5 + i * 0.3 : (t * 0.3 + i / 2) % 1
    ring(g, `rgb(232 241 243 / ${(1 - k) * 0.5})`, 0, 0, 0.03 + k * 0.24, 0.008)
  }
  g.restore()
}
const bath = (s: Shot) => {
  const { g, w, h, t, calm } = s
  fill(s, '#efcfa4')
  g.fillStyle = '#87382c'
  g.fillRect(0, h * 0.74, w, h)
  g.fillStyle = '#6d2a22'
  g.fillRect(0, h * 0.73, w, h * 0.014)
  const [x, y, a] = [w * 0.5, h * 0.42, h * 0.52]
  g.fillStyle = '#d9a441'
  for (const f of [-1, 1]) g.beginPath(), g.moveTo(x + f * a * 0.7, h * 0.76), g.lineTo(x + f * a * 0.82, h * 0.86), g.lineTo(x + f * a * 0.6, h * 0.78), g.fill()
  g.fillStyle = '#c9b89a'
  g.beginPath()
  g.moveTo(x - a, y)
  g.bezierCurveTo(x - a * 0.94, h * 0.86, x - a * 0.5, h * 0.82, x, h * 0.82)
  g.bezierCurveTo(x + a * 0.5, h * 0.82, x + a * 0.94, h * 0.86, x + a, y)
  g.fill()
  g.fillStyle = '#fdf3dc'
  g.beginPath()
  g.moveTo(x - a, y)
  g.bezierCurveTo(x - a * 0.94, h * 0.83, x - a * 0.5, h * 0.79, x - a * 0.1, h * 0.79)
  g.bezierCurveTo(x + a * 0.36, h * 0.78, x + a * 0.68, h * 0.74, x + a * 0.76, y)
  g.fill()
  oval(g, '#fffaf0', x, y, a * 1.03, a * 0.19)
  oval(g, '#8aa6b5', x, y + h * 0.006, a * 0.95, a * 0.145)
  oval(g, '#a4bdc9', x - a * 0.1, y - h * 0.008, a * 0.74, a * 0.085)
  for (let i = 0; i < 3; i++) ring(g, 'rgb(240 247 249 / .6)', x + a * (i - 1) * 0.5 + (calm ? 0 : Math.sin(t + i) * h * 0.008), y + h * 0.01 * (i % 2), a * 0.12, h * 0.005, 0.22)
}
/** Colonies: the same places in the dish and in the patient. */
const DOTS = Array.from({ length: 26 }, (_, i) => { const r = Math.sqrt(rnd(i + 3)); const a = rnd(i + 60) * 6.28; return [Math.cos(a) * r, Math.sin(a) * r, 0.5 + rnd(i + 90) * 0.7] })
const leaf = (g: CanvasRenderingContext2D, x: number, y: number, r: number, f: number, c: string) => {
  g.save()
  g.translate(x, y)
  g.rotate(f > 0 ? -0.42 : 0.42)
  g.scale(f * r, r)
  g.fillStyle = c
  g.beginPath()
  for (const [i, p] of [[0, 0], [2, -7], [9, -16], [14, -8], [30, -12], [25, 0], [31, 12], [15, 8], [9, 16], [3, 6]].entries()) i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])
  g.fill()
  g.restore()
}

export const tape: Reel = {
  id: '109',
  cls: 'Euclid',
  route: '/scp/109',
  ink: '#7f9fb0',
  say: [
    [TX('The water comes up to here.', 'A água vem até aqui.'), TX('A whole bath later, it still does.', 'Depois de um banho inteiro, ainda vem.')],
    [TX('An army canteen from about 1899.', 'Um cantil do exército, de cerca de 1899.'), TX('It is always nearly full and always weighs 3.16 kg.', 'Está sempre quase cheio e pesa sempre 3,16 kg.')],
    [TX('In a dish, bacteria did very well in the water.', 'No prato, as bactérias gostaram da água.'), TX('In a patient, it killed nearly all of them within a day.', 'No paciente, ela matou quase todas em um dia.')],
    [TX('Every Friday, some of it goes to a doctor’s office.', 'Toda sexta, um pouco vai para a sala de um doutor.'), TX('It is for the okra.', 'É para o quiabo.')],
  ],
  ask: TX('Close it tight', 'Feche com força'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) {
      if (k > 0.42 && k < 0.7) bath(s)
      else mouth(s, h * mix(0.72, 0.86, calm ? 0.5 : k > 0.5 ? span(k, 0.7, 1) : span(k, 0, 0.42)))
    } else if (b === 2) {
      // left, the dish; right, somebody in bed. The same dots in both
      fill(s, '#2f6457')
      g.fillStyle = '#efcfa4'
      g.fillRect(w * 0.5, 0, w * 0.5, h)
      const r = Math.min(h * 0.32, w * 0.2)
      const [x, y] = [w * 0.25, h * 0.45]
      const q = calm ? (k < 0.3 ? 0.2 : 1) : span(k, 0.04, 0.46)
      oval(g, 'rgb(20 40 36 / .5)', x + r * 0.06, y + r * 0.09, r * 1.06)
      oval(g, '#dfe9e6', x, y, r * 1.05)
      oval(g, '#a4bdc9', x, y, r * 0.96)
      for (const [i, d] of DOTS.entries()) if (i < 4 + q * 22) oval(g, i % 3 ? '#d9a441' : '#e8bf6a', x + d[0] * r * 0.82, y + d[1] * r * 0.82, r * 0.075 * d[2] * (0.5 + q))
      ring(g, 'rgb(255 255 255 / .8)', x, y, r, h * 0.008)
      // the patient: a head on a pillow and a chest
      const u = h * 0.0021
      const X = w * 0.75
      g.save()
      g.translate(X, h * 0.42)
      g.scale(u, u)
      g.fillStyle = '#fffaf0'
      g.beginPath()
      g.roundRect(-104, -170, 208, 130, 34)
      g.fill()
      g.fillStyle = '#c48a60'
      g.beginPath()
      g.roundRect(-46, -138, 92, 104, 42)
      g.roundRect(-15, -44, 30, 40, 8)
      g.fill()
      g.fillStyle = '#2a1a18'
      g.beginPath()
      g.moveTo(-47, -92)
      g.quadraticCurveTo(-50, -144, 0, -144)
      g.quadraticCurveTo(50, -144, 47, -92)
      g.quadraticCurveTo(12, -122, -47, -92)
      g.fill()
      const well = k > 0.86 || (calm && k > 0.6)
      g.strokeStyle = INK
      g.lineWidth = 4
      g.lineCap = 'round'
      g.beginPath()
      if (well) g.arc(-18, -82, 3, 0, 7), g.moveTo(21, -82), g.arc(18, -82, 3, 0, 7)
      else g.moveTo(-25, -82), g.quadraticCurveTo(-18, -77, -11, -82), g.moveTo(11, -82), g.quadraticCurveTo(18, -77, 25, -82)
      g.moveTo(-10, -56)
      g.quadraticCurveTo(0, well ? -48 : -59, 10, -56)
      g.stroke()
      g.fillStyle = '#9d8aa0'
      g.beginPath()
      g.moveTo(-104, 170)
      g.lineTo(-88, 18)
      g.quadraticCurveTo(-78, -12, -34, -14)
      g.lineTo(34, -14)
      g.quadraticCurveTo(78, -12, 88, 18)
      g.lineTo(104, 170)
      g.fill()
      g.restore()
      const m = calm ? (k > 0.6 ? 1 : 0) : span(k, 0.52, 0.94)
      for (const [i, d] of DOTS.entries()) {
        const a = i === 7 || i === 19 ? 1 : 1 - ease((m * 1.5 - rnd(i + 20) * 0.5) * 1)
        if (a > 0.02) oval(g, `rgb(232 191 106 / ${a})`, X + d[0] * 62 * u, h * 0.42 + (78 + d[1] * 58) * u, 9 * d[2] * u * (0.6 + a * 0.4))
      }
    } else if (b === 3) {
      // the sill, and the calendar losing its Fridays
      fill(s, '#5f8d7e')
      const n = Math.min(5, Math.floor(k * 6))
      const f = calm ? 1 : span(k * 6 - n, 0, 0.4)
      const z = h * 0.0032
      g.fillStyle = '#8c3a2a'
      g.fillRect(w * 0.12, 0, w * 0.46, h * 0.76)
      g.fillStyle = ['#94ccd6', '#a9d3d2', '#c3d3c4', '#94ccd6', '#8fbfd0', '#a9d3d2'][n]
      g.fillRect(w * 0.135, 0, w * 0.43, h * 0.735)
      g.fillStyle = '#8c3a2a'
      g.fillRect(w * 0.344, 0, w * 0.012, h * 0.74)
      g.fillStyle = '#f8e4c0'
      g.fillRect(w * 0.08, h * 0.74, w * 0.54, h * 0.06)
      g.save()
      g.translate(w * 0.35, h * 0.74)
      g.scale(z, z)
      const q = (n + f) / 6
      const H = 40 + q * 128
      g.strokeStyle = '#4c7d43'
      g.lineCap = 'round'
      g.lineWidth = 4 + q * 3
      g.beginPath()
      g.moveTo(0, -30)
      g.quadraticCurveTo(7, -30 - H * 0.5, 0, -30 - H)
      g.stroke()
      const sway = calm ? 0 : Math.sin(t * 1.4) * 0.6
      const m = 2 + Math.floor(q * 6)
      for (let i = 0; i < m; i++) leaf(g, 2 + sway * i * 0.4, -30 - (H * (i + 1)) / (m + 0.4), (0.75 + q * 0.75) * (1.15 - i * 0.07), i % 2 ? -1 : 1, i % 3 ? '#5f9a50' : '#4c7d43')
      if (q > 0.6) {
        const c = span(q, 0.6, 0.85)
        g.save()
        g.translate(sway * 2, -34 - H)
        g.scale(c * 1.25, c * 1.25)
        for (let i = 0; i < 5; i++) g.save(), g.rotate(i * 1.2566), oval(g, i % 2 ? '#fbeeb0' : '#f6e08a', 0, -14, 10, 14), g.restore()
        oval(g, '#7a2340', 0, 0, 7)
        oval(g, '#fff6cf', 0, 0, 3)
        g.restore()
      }
      g.fillStyle = '#c98f54'
      g.beginPath()
      g.moveTo(-24, -36)
      g.lineTo(24, -36)
      g.lineTo(17, 0)
      g.lineTo(-17, 0)
      g.fill()
      g.fillStyle = '#d9a441'
      g.fillRect(-28, -42, 56, 11)
      g.restore()
      // the calendar
      const [cx, cy, cw, ch] = [w * 0.68, h * 0.2, h * 0.3, h * 0.36]
      const page = (dx: number, dy: number, a: number) => {
        g.save()
        g.translate(cx + dx + cw / 2, cy + dy)
        g.rotate(a)
        g.fillStyle = '#fffaf0'
        g.fillRect(-cw / 2, 0, cw, ch)
        g.fillStyle = '#c0321f'
        g.fillRect(-cw / 2, 0, cw, ch * 0.24)
        g.fillStyle = INK
        g.textAlign = 'center'
        g.font = `800 ${Math.round(ch * (s.L === 'en' ? 0.4 : 0.3))}px 'Big Shoulders Stencil', sans-serif`
        g.fillText(s.L === 'en' ? 'FRI' : 'SEXTA', 0, ch * 0.76)
        g.restore()
      }
      page(0, 0, 0)
      if (!calm && n > 0 && f < 1) page(f * h * 0.14, f * f * h * 0.9, f * 0.7)
    } else {
      // the cap going down: a turn, another one, and the blue sliver is gone
      const q = ease(p)
      mouth(s, h * 0.86)
      const z = h * 0.86
      const [x, y] = [w * 0.5 + (1 - q) * z * 0.36, h * 0.5 + (1 - q) * z * 0.08]
      const r = z * mix(0.47, 0.4, q)
      oval(g, `rgb(30 14 12 / ${mix(0.22, 0.45, q)})`, x + (1 - q) * z * 0.1 + z * 0.015, y + (1 - q) * z * 0.12 + z * 0.02, r * 1.02)
      g.save()
      g.translate(x, y)
      g.rotate(q * Math.PI * 4.5 + (calm ? 0 : Math.sin(t * 1.3) * 0.02 * (1 - q)))
      oval(g, '#7f8a88', 0, 0, r)
      g.fillStyle = '#5d6866'
      for (let i = 0; i < 30; i++) g.save(), g.rotate((i / 30) * Math.PI * 2), g.fillRect(-r * 0.018, -r * 1.015, r * 0.036, r * 0.12), g.restore()
      oval(g, '#aeb6b3', 0, 0, r * 0.88)
      oval(g, '#c9d0cb', -r * 0.03, -r * 0.04, r * 0.78)
      g.lineCap = 'round'
      g.strokeStyle = '#7f8a88'
      g.lineWidth = r * 0.16
      g.beginPath()
      g.moveTo(-r * 0.42, 0)
      g.quadraticCurveTo(0, -r * 0.1, r * 0.42, 0)
      g.stroke()
      g.strokeStyle = '#eef2ee'
      g.lineWidth = r * 0.05
      g.beginPath()
      g.moveTo(-r * 0.4, -r * 0.04)
      g.quadraticCurveTo(0, -r * 0.14, r * 0.4, -r * 0.04)
      g.stroke()
      g.restore()
      if (p > 0.96) {
        // the last drop, on the tin
        const c = span(p, 0.96, 1)
        oval(g, `rgb(150 177 191 / ${c})`, x + r * 1.12, y + r * 0.5, h * 0.02 * c, h * 0.017 * c)
        oval(g, `rgb(240 247 249 / ${c})`, x + r * 1.1, y + r * 0.485, h * 0.006 * c)
      }
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.42)
  },
  hit: (b) => {
    if (b === 0) sfx('agua', { vol: 0.22 }), sfx('despeja', { vol: 0.25, at: 1.6 })
    if (b === 2) for (let i = 0; i < 9; i++) note({ f: 520 + rnd(i) * 420, to: 760 + rnd(i) * 420, type: 'sine', dur: 0.06, vol: 0.022, at: 0.2 + i * 0.2 })
    if (b === 3) for (let i = 0; i < 5; i++) sfx('papel', { vol: 0.16, at: 0.9 + i * 0.95 })
    if (b === 4) sfx('metal', { vol: 0.16, rate: 1.4 })
  },
  work: (p) => {
    if (Math.random() < 0.16) hush({ f: 2500 - p * 1100, q: 5, dur: 0.08, vol: 0.035 })
  },
}
