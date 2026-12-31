// SCP-294: the cup, and whatever is in it.
import { type More } from './list'
import { type Drink } from './page'

export const isEmpty = (d: More) => d.fill === 0
const N = 720
export function cupArt(cv: HTMLCanvasElement, reduced: boolean) {
  const g = cv.getContext('2d')!
  cv.width = cv.height = N
  const s = { fill: 0, pour: 0, x: 0, y: 0, d: null as Drink | null, t: 0, /** Seconds since the pour ended. */ rest: 0, /** Lifted to be drunk. */ lift: 0, /** The guard's arm, from away to holding. */ hand: 0 }
  const cx = N / 2
  const top = 330
  const bot = 660
  const RX = 214
  const RY = 74
  const at = (k: number) => ({ y: bot - 26 - (bot - 26 - top) * k, rx: 146 + (RX - 146) * k, ry: 46 + (RY - 46) * k })
  const el = (y: number, rx: number, ry: number, a = 0, b = Math.PI * 2, r = false) => g.ellipse(cx, y, rx, ry, 0, a, b, r)
  const soft = (px: number, py: number, r: number, c: string, a: number) => {
    const q = g.createRadialGradient(px, py, 0, px, py, r)
    q.addColorStop(0, c)
    q.addColorStop(1, 'rgb(255 255 255 / 0)')
    g.globalAlpha = a
    g.fillStyle = q
    g.fillRect(px - r, py - r, r * 2, r * 2)
    g.globalAlpha = 1
  }
  const spout = () => {
    g.fillStyle = '#5d101b'
    g.fillRect(cx - 62, 0, 124, 30)
    g.fillStyle = '#d5dadb'
    g.fillRect(cx - 30, 30, 60, 26)
    g.fillStyle = '#8d9899'
    g.fillRect(cx + 8, 30, 22, 26)
  }
  /** One of the two guards. A sleeve, a cuff, a glove round the cup. */
  const arm = () => {
    const ax = cx + RX - 34 + (1 - s.hand) * 460 + s.x
    const ay = top + 176
    g.fillStyle = '#1b2733'
    g.beginPath()
    g.moveTo(ax + 118, ay - 52)
    g.lineTo(N + 760, ay - 108)
    g.lineTo(N + 760, ay + 118)
    g.lineTo(ax + 118, ay + 60)
    g.fill()
    g.fillStyle = '#2b3b4b'
    g.fillRect(ax + 100, ay - 58, 34, 124)
    g.fillStyle = '#3d3a36'
    g.beginPath()
    g.roundRect(ax - 4, ay - 50, 118, 104, 34)
    g.fill()
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#47433e' : '#3d3a36'
      g.beginPath()
      g.roundRect(ax - 78 + Math.abs(i - 1.4) * 9, ay - 50 + i * 26, 112, 24, 12)
      g.fill()
    }
    g.fillStyle = 'rgb(255 255 255 / 0.12)'
    g.beginPath()
    g.roundRect(ax + 12, ay - 42, 78, 14, 7)
    g.fill()
  }
  const draw = () => {
    const { d, t } = s
    const hotc = d?.look === 'glow'
    const cold = d?.look === 'cold'
    g.clearRect(0, 0, N, N)
    if (d && s.fill > 0.05 && (hotc || d.k === 'feeling') && !s.x) {
      // what shines, shines on the counter
      g.globalCompositeOperation = 'lighter'
      g.save()
      g.translate(0, bot + 6)
      g.scale(1, 0.2)
      soft(cx, 0, 340, d.c, (hotc ? 0.75 : 0.35) * s.fill)
      g.restore()
      g.globalCompositeOperation = 'source-over'
    }
    if (s.lift) spout()
    g.save()
    g.translate(s.x, s.y)
    if (s.lift) {
      g.translate(cx, bot)
      g.rotate(-0.34 * s.lift)
      g.scale(1 + 0.14 * s.lift, 1 + 0.14 * s.lift)
      g.translate(-cx, -bot - 40 * s.lift)
    }
    // shadow, body
    g.fillStyle = 'rgb(10 30 34 / 0.34)'
    g.beginPath()
    g.ellipse(cx + 40, bot + 10, 200, 36, 0, 0, 7)
    g.fill()
    const p = g.createLinearGradient(cx - RX, 0, cx + RX, 0)
    ;['#e6dccb', '#fffaf0', '#f1e8d8', '#b9ab95'].forEach((c, i) => p.addColorStop([0, 0.3, 0.62, 1][i], c))
    const body = () => {
      g.beginPath()
      g.moveTo(cx - RX, top)
      g.lineTo(cx - 146, bot)
      el(bot, 146, 40, Math.PI, 0, true)
      g.lineTo(cx + RX, top)
      el(top, RX, RY, 0, Math.PI)
    }
    body()
    g.fillStyle = p
    g.fill()
    // a printed band: steam and beans, ours
    g.save()
    body()
    g.clip()
    g.strokeStyle = '#8c1c2b'
    g.lineWidth = 58
    g.beginPath()
    el(top + 168, 190, 62, 0, Math.PI)
    g.stroke()
    g.strokeStyle = '#fffaf0'
    g.lineWidth = 7
    for (let i = -3; i <= 3; i++) {
      const bx = cx + Math.sin(i * 0.42) * 178
      const by = top + 168 + Math.cos(i * 0.42) * 62
      g.beginPath()
      g.moveTo(bx - 5, by + 18)
      g.bezierCurveTo(bx - 20, by + 4, bx + 12, by - 4, bx - 3, by - 18)
      g.stroke()
    }
    if (d && /cassy|085/i.test(d.q)) {
      // printed in ink: a soda fountain glass, for somebody who lives on paper
      g.save()
      g.translate(cx + 6, top + 168)
      g.fillStyle = '#fffaf0'
      g.beginPath()
      g.ellipse(0, 16, 84, 96, 0, 0, 7)
      g.fill()
      g.strokeStyle = '#2a1c16'
      g.lineWidth = 5
      g.lineJoin = 'round'
      g.fillStyle = '#7a4a2c'
      g.beginPath()
      g.moveTo(-34, -22)
      g.lineTo(-18, 56)
      g.lineTo(18, 56)
      g.lineTo(34, -22)
      g.closePath()
      g.fill()
      g.stroke()
      g.fillStyle = '#fff'
      g.beginPath()
      for (const [px, py, pr] of [[-20, -30, 19], [18, -30, 19], [0, -48, 20]]) {
        g.moveTo(px + pr, py)
        g.arc(px, py, pr, 0, 7)
      }
      g.stroke()
      g.fill()
      g.beginPath()
      g.moveTo(0, 56)
      g.lineTo(0, 78)
      g.moveTo(-24, 80)
      g.lineTo(24, 80)
      g.moveTo(12, -58)
      g.lineTo(34, -92)
      g.stroke()
      g.fillStyle = '#b3202c'
      g.beginPath()
      g.arc(-4, -72, 9, 0, 7)
      g.fill()
      g.restore()
    }
    if (cold && s.fill > 0.08) {
      // frost climbs the paper as the cup fills
      const k = at(s.fill)
      const f = g.createLinearGradient(0, k.y + 20, 0, bot + 30)
      f.addColorStop(0, 'rgb(236 250 255 / 0)')
      f.addColorStop(0.35, 'rgb(236 250 255 / 0.72)')
      f.addColorStop(1, 'rgb(214 240 250 / 0.9)')
      g.fillStyle = f
      g.fillRect(0, k.y, N, bot)
      g.strokeStyle = 'rgb(255 255 255 / 0.95)'
      g.lineWidth = 3
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39
        const fx = cx + Math.sin(a) * 168
        const fy = k.y + 90 + ((i * 53) % Math.max(40, bot - k.y - 60))
        g.beginPath()
        for (let j = 0; j < 3; j++) {
          const o = a + (j * Math.PI) / 3
          g.moveTo(fx - Math.cos(o) * 13, fy - Math.sin(o) * 13)
          g.lineTo(fx + Math.cos(o) * 13, fy + Math.sin(o) * 13)
        }
        g.stroke()
      }
    }
    if (hotc && s.fill > 0.05) {
      const k = at(s.fill)
      g.globalCompositeOperation = 'multiply'
      const q = g.createLinearGradient(0, k.y, 0, bot)
      q.addColorStop(0, '#ffb067')
      q.addColorStop(1, '#ffe6c4')
      g.fillStyle = q
      g.fillRect(0, k.y + 40, N, bot)
      g.globalCompositeOperation = 'source-over'
    }
    g.restore()
    // inside
    g.save()
    g.beginPath()
    el(top, RX - 9, RY - 6)
    g.clip()
    const q = g.createLinearGradient(0, top - RY, 0, top + RY)
    q.addColorStop(0, '#a99b86')
    q.addColorStop(1, '#efe6d6')
    g.fillStyle = q
    g.fillRect(0, 0, N, N)
    if (d && s.fill > 0) {
      const k = at(s.fill * 0.9)
      const w = reduced ? 0 : Math.sin(t * 5) * 2 * s.pour
      g.fillStyle = d.c
      g.beginPath()
      el(k.y + w, k.rx, k.ry)
      g.fill()
      g.save()
      g.clip()
      if (d.c2) {
        // two liquids that keep to themselves: two arms turning round each other
        const lv = reduced ? 1 : t * 0.35
        g.fillStyle = d.c2
        g.beginPath()
        for (const z of [0, Math.PI]) {
          for (let a = 0; a <= 1.001; a += 0.05) g.lineTo(cx + Math.cos(lv + z + a * 2.6) * k.rx * a * 1.05, k.y + Math.sin(lv + z + a * 2.6) * k.ry * a * 1.05)
          for (let a = 1; a >= 0; a -= 0.05) g.lineTo(cx + Math.cos(lv + z + 1.5 + a * 2.6) * k.rx * a * 1.05, k.y + Math.sin(lv + z + 1.5 + a * 2.6) * k.ry * a * 1.05)
        }
        g.fill()
      }
      const sh = g.createLinearGradient(cx - k.rx, k.y - k.ry, cx + k.rx, k.y + k.ry)
      if (d.look === 'metal') ['#fff', '#6f7c82', '#f4f8fa', '#5a666b', '#e8eef0'].forEach((c, i) => sh.addColorStop(i / 4, c))
      else {
        sh.addColorStop(0, 'rgb(255 255 255 / 0.5)')
        sh.addColorStop(0.3, 'rgb(255 255 255 / 0.04)')
        sh.addColorStop(1, 'rgb(0 0 0 / 0.3)')
      }
      g.fillStyle = sh
      g.fillRect(0, 0, N, N)
      const lv = reduced ? 1 : t
      if (d.look === 'glow') for (let i = 0; i < 6; i++) soft(cx + Math.sin(lv * 0.3 + i * 2) * k.rx * 0.6, k.y + Math.cos(lv * 0.24 + i * 1.7) * k.ry * 0.5, 90, '#fff3b8', 0.6)
      if (d.look === 'thick') {
        // it lands in folds, and they take their time to lie down
        const still = s.pour > 0 ? 1 : Math.max(0, 1 - s.rest * 0.22)
        if (still > 0.02) for (let i = 0; i < 6; i++) {
          const a = (reduced ? 1 : t) * 5 + i * 1.05
          const o = 1 - i / 7
          g.strokeStyle = i % 2 ? `rgb(255 255 255 / ${0.26 * still})` : `rgb(0 0 0 / ${0.2 * still})`
          g.lineWidth = 9 * o + 3
          g.beginPath()
          g.ellipse(cx + Math.cos(a) * 9 * o, k.y - (6 - i) * 2.4 * still, 22 + i * 17, (22 + i * 17) * 0.36, 0, 0, 7)
          g.stroke()
        }
      }
      if (d.look === 'odd') {
        g.strokeStyle = 'rgb(255 255 255 / 0.45)'
        g.lineWidth = 7
        for (let i = 0; i < 4; i++) {
          g.beginPath()
          for (let a = 0; a < 5; a += 0.2) g.lineTo(cx + Math.cos(a + i * 1.6 + lv * 0.5) * k.rx * (0.12 + a * 0.16), k.y + Math.sin(a + i * 1.6 + lv * 0.5) * k.ry * (0.12 + a * 0.16))
          g.stroke()
        }
      }
      if (d.look === 'foam' || d.look === 'fizz') {
        const fo = d.look === 'foam'
        for (let i = 0; i < (fo ? 170 : 54); i++) {
          const a = i * 2.4
          const r = Math.sqrt((i + 0.5) / (fo ? 170 : 54))
          const b = reduced ? 0.8 : fo ? 1 : (Math.sin(lv * (2 + (i % 5) * 0.6) + i) + 1) / 2
          g.fillStyle = fo ? (i % 3 ? '#fff9ea' : '#f1e3c6') : `rgb(255 255 255 / ${0.25 + b * 0.5})`
          g.beginPath()
          g.ellipse(cx + Math.cos(a) * r * k.rx * 0.97, k.y + Math.sin(a) * r * k.ry * 0.95, fo ? 22 : 3 + b * 5, fo ? 12 : 2 + b * 3, 0, 0, 7)
          g.fill()
        }
      }
      g.restore()
      if (s.pour > 0) {
        g.fillStyle = 'rgb(255 255 255 / 0.4)'
        g.beginPath()
        g.ellipse(cx, k.y, 34, 11, 0, 0, 7)
        g.fill()
      }
    }
    g.restore()
    if (d && s.pour > 0) {
      // the stream, down to the surface
      const k = at(s.fill * 0.9)
      g.save()
      g.beginPath()
      g.rect(0, 0, N, top - RY * 0.2)
      el(top, RX - 9, RY - 6)
      g.clip()
      const w = (d.look === 'thick' ? 9 : 15) * s.pour
      const q = g.createLinearGradient(cx - w, 0, cx + w, 0)
      q.addColorStop(0, d.c)
      q.addColorStop(0.35, d.look === 'glow' ? '#fff0b0' : d.c)
      q.addColorStop(1, d.c)
      g.fillStyle = q
      g.beginPath()
      g.moveTo(cx - w * 1.2, -40)
      for (let y = -40; y < k.y; y += 30) g.lineTo(cx - w + (reduced ? 0 : Math.sin(y * 0.05 - t * 22) * 2), y)
      for (let y = k.y; y > -40; y -= 30) g.lineTo(cx + w + (reduced ? 0 : Math.sin(y * 0.05 - t * 22 + 1) * 2), y)
      g.fill()
      g.fillStyle = 'rgb(255 255 255 / 0.3)'
      g.fillRect(cx - w * 0.5, -40, w * 0.3, k.y + 34)
      g.restore()
    }
    // front lip over everything
    g.strokeStyle = '#fffaf0'
    g.lineWidth = 15
    g.beginPath()
    el(top, RX - 3, RY - 2)
    g.stroke()
    g.strokeStyle = 'rgb(120 100 70 / 0.4)'
    g.lineWidth = 2
    g.beginPath()
    el(top + 6, RX + 3, RY + 3, 0, Math.PI)
    g.stroke()
    g.restore()
    if (!s.lift) spout()
    if (d && s.fill > 0.4 && !s.lift && !s.x) {
      const a = (s.fill - 0.4) / 0.6
      const lv = reduced ? 3 : t
      if (d.look === 'hot' || d.look === 'glow')
        for (let i = 0; i < 16; i++) {
          const k = (lv * 0.13 + i / 16) % 1
          soft(cx + Math.sin(i * 5 + k * 4) * (60 + k * 70), top - 20 - k * 290, 46 + k * 60, d.look === 'glow' ? '#ffce8a' : '#ffffff', a * 0.3 * Math.sin(k * Math.PI))
        }
      if (d.look === 'cold')
        for (let i = 0; i < 26; i++) {
          const k = (lv * 0.16 + i / 26) % 1
          const z = i % 2 ? 1 : -1
          soft(cx + z * (RX * (0.4 + Math.min(1, k * 2) * 0.72) + k * 40), top - 16 + Math.max(0, k - 0.3) * 460, 70 + k * 50, '#ffffff', a * 0.6 * Math.sin(k * Math.PI))
        }
      if (d.look === 'glow') {
        g.globalCompositeOperation = 'lighter'
        soft(cx, top, 300, d.c, 0.32 * a)
        g.globalCompositeOperation = 'source-over'
      }
      if (d.look === 'fizz')
        // what jumps out of the glass when you put your nose near it
        for (let i = 0; i < 22; i++) {
          const k = (lv * (0.5 + (i % 5) * 0.12) + i * 0.37) % 1
          g.fillStyle = `rgb(255 255 255 / ${0.85 * a * (1 - k)})`
          g.beginPath()
          g.arc(cx + Math.sin(i * 2.4) * RX * 0.72 + Math.sin(i) * k * 26, top - 10 - Math.sin(k * Math.PI * 0.8) * (34 + (i % 4) * 16), 2.4 + (i % 3), 0, 7)
          g.fill()
        }
    }
    if (s.hand > 0) {
      arm()
      // the sleeve ends softly, not in a straight cut, and what he takes away is gone before it gets to the edge
      g.globalCompositeOperation = 'destination-out'
      const q = g.createLinearGradient(N - 60, 0, N, 0)
      q.addColorStop(0, 'rgb(0 0 0 / 0)')
      q.addColorStop(1, 'rgb(0 0 0 / 1)')
      g.fillStyle = q
      g.fillRect(N - 60, 0, 60, N)
      g.fillStyle = `rgb(0 0 0 / ${Math.max(0, Math.min(1, (s.x - 20) / 190))})`
      g.fillRect(0, 0, N, N)
      g.globalCompositeOperation = 'source-over'
    }
  }
  return { s, draw }
}
