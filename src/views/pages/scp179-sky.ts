// SCP-179: what the eyepiece shows. First the Sun through a dark glass, then, closer, the figure beside it, and from her
// hand outwards a chart made of glass plates, which are negatives: pale sky, black stars. One unit is the radius of the eyepiece.
import type { Lang } from '../../i18n'
import { figure, reach, type Limb } from './scp179-body'
import { ORBITS, T } from './scp179-words'

type G = CanvasRenderingContext2D
/** Between her shoulders, on the chart, and the size of one of her units. */
export const O = { x: 0, y: -0.18 }
export const UNIT = 0.0135
/** Where the chart ends. */
export const EDGE = 10.2
const RIMY = 0.42 // the edge of the Sun when she is close
const RS = 3.2
const R0 = 0.42
const PEN = '#2f201a'
const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k = lim(k), k * k * (3 - 2 * k))
const rnd = (i: number, j = 0) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 19.7) * 43758.5453
  return v - Math.floor(v)
}
/** Away from the arm that is always up. */
/** Little by little, as the arm on that side goes up. */
const leans = (v: { limbs: Limb[] }) => 0.05 - 0.55 * Math.max(0, ...v.limbs.map((l) => (l.side > 0 && l.th === 94 ? ease(l.k) : 0)))
export interface P2 { x: number; y: number }
/** A point of the line that leaves this arm. d is counted from her shoulder. */
export const along = (l: Limb, d: number): P2 => {
  const r = reach(l)
  const a = (l.th * Math.PI) / 180
  return { x: O.x + r.x * UNIT + Math.cos(a) * d, y: O.y + r.y * UNIT - Math.sin(a) * d }
}
/** How far along the line, and how far off it. */
export const offLine = (l: Limb, p: P2) => {
  const b = along(l, 0)
  const a = (l.th * Math.PI) / 180
  const [dx, dy] = [p.x - b.x, p.y - b.y]
  return { d: dx * Math.cos(a) - dy * Math.sin(a), off: Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) }
}

export interface Mark { l: Limb; at: P2; d: number; found: boolean; kind: 'rock' | 'ours' | 'sea' }
export interface View {
  R: number
  L: Lang
  /** The glass is still in the hand: where it is, seen from the Sun. */
  gx: number
  gy: number
  /** 0 the whole Sun, 1 beside her. */
  z: number
  /** Shows the Earth beside the Sun. */
  earth: number
  cx: number
  cy: number
  limbs: Limb[]
  nod: number
  t: number
  sway: number
  marks: Mark[]
  /** Only the first stretch of each line is drawn. */
  stub: boolean
  comet: P2 | null
  /** 0..1, how much light the plate has taken. */
  expo: number
  /** 0..1, the two years of the first rock. */
  trail: number
  cross: boolean
}

export function sky(R: number, dpr: number) {
  const tex = (w: number, h: number, f: (g: G) => void) => {
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(w))
    c.height = Math.max(1, Math.round(h))
    f(c.getContext('2d')!)
    return c
  }
  const D = 640
  const disc = tex(D, D, (g) => {
    const h = D / 2
    g.translate(h, h)
    const q = g.createRadialGradient(0, 0, 0, 0, 0, h - 1)
    for (const [k, c] of [[0, '#ffc65c'], [0.55, '#ffa53a'], [0.86, '#f27a1d'], [0.985, '#cf4d10'], [1, 'rgb(207 77 16 / 0)']] as [number, string][]) q.addColorStop(k, c)
    g.fillStyle = q
    g.beginPath()
    g.arc(0, 0, h - 1, 0, 7)
    g.fill()
    g.clip()
    for (let i = 0; i < 2200; i++) {
      const a = rnd(i) * 6.283
      const r = Math.sqrt(rnd(i, 1)) * h * 0.97
      g.fillStyle = i % 2 ? 'rgb(255 226 140 / .13)' : 'rgb(190 62 8 / .1)'
      g.beginPath()
      g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 3 + rnd(i, 2) * 5, (3 + rnd(i, 3) * 4) * Math.sqrt(1 - (r / h) ** 2 * 0.9), a + 1.57, 0, 7)
      g.fill()
    }
    // two groups of spots, away from the pole
    for (const [px, py, s] of [[-0.34, -0.3, 1], [-0.28, -0.27, 0.55], [-0.41, -0.33, 0.4], [0.37, 0.2, 0.8], [0.43, 0.22, 0.45]]) {
      g.fillStyle = 'rgb(172 56 8 / .75)'
      g.beginPath(); g.ellipse(px * h, py * h, 11 * s, 9 * s, 0.4, 0, 7); g.fill()
      g.fillStyle = '#4a1503'
      g.beginPath(); g.ellipse(px * h, py * h, 5.5 * s, 4.5 * s, 0.4, 0, 7); g.fill()
    }
  })
  // the pole from close by. The centre of the Sun is RS below its edge.
  const HX = 2.15
  const [HT, HB] = [1.7, 1.15]
  const hs = R * Math.min(dpr, 1.25)
  const pole = tex(HX * 2 * hs, (HT + HB) * hs, (g) => {
    g.scale(hs, hs)
    g.translate(HX, HT + RS)
    g.globalCompositeOperation = 'source-over'
    // the wind, seen as rays
    for (let i = 0; i < 70; i++) {
      const a = (rnd(i, 5) - 0.5) * 1.5
      const len = 0.5 + rnd(i, 6) * 1.25
      const w = 0.004 + rnd(i, 7) * 0.02
      const q = g.createLinearGradient(0, -RS, 0, -RS - len)
      q.addColorStop(0, 'rgb(255 232 150 / .26)')
      q.addColorStop(1, 'rgb(255 214 120 / 0)')
      g.save()
      g.rotate(a)
      g.fillStyle = q
      g.beginPath()
      g.moveTo(-w, -RS + 0.02); g.lineTo(w, -RS + 0.02); g.lineTo(w * 2.4, -RS - len); g.lineTo(-w * 2.4, -RS - len)
      g.fill()
      g.restore()
    }
    const halo = g.createRadialGradient(0, 0, RS * 0.98, 0, 0, RS + 0.55)
    halo.addColorStop(0, 'rgb(255 226 140 / .9)')
    halo.addColorStop(0.16, 'rgb(255 190 84 / .5)')
    halo.addColorStop(1, 'rgb(255 160 60 / 0)')
    g.fillStyle = halo
    g.beginPath(); g.arc(0, 0, RS + 0.55, 0, 7); g.fill()
    // arches of fire on the edge
    g.lineCap = 'round'
    for (const [a, w, h] of [[-0.44, 0.13, 0.3], [-0.5, 0.06, 0.13], [0.39, 0.1, 0.17], [0.58, 0.16, 0.34]]) for (let i = 0; i < 7; i++) {
      g.save()
      g.rotate(a)
      g.strokeStyle = i % 2 ? 'rgb(255 132 34 / .75)' : 'rgb(222 74 12 / .6)'
      g.lineWidth = 0.011
      const k = 1 - i * 0.075
      g.beginPath()
      g.moveTo(-w * k, -RS + 0.02)
      g.bezierCurveTo(-w * k * 1.3, -RS - h * k * 1.3, w * k * 1.3, -RS - h * k * 1.3, w * k, -RS + 0.02)
      g.stroke()
      g.restore()
    }
    const q = g.createRadialGradient(0, 0, RS - 1.3, 0, 0, RS)
    for (const [k, c] of [[0, '#ffb545'], [0.6, '#ff9c33'], [0.93, '#fb8424'], [0.985, '#ffc766'], [1, '#ffe39a']] as [number, string][]) q.addColorStop(k, c)
    g.fillStyle = q
    g.beginPath(); g.arc(0, 0, RS, 0, 7); g.fill()
    g.save()
    g.clip()
    for (let i = 0; i < 3400; i++) {
      const a = (rnd(i, 11) - 0.5) * 1.55
      const depth = rnd(i, 12) ** 1.7 * 1.25
      const r = RS - depth
      const s = 0.006 + 0.026 * Math.min(1, depth * 1.3)
      g.fillStyle = i % 3 === 0 ? 'rgb(255 236 160 / .3)' : i % 3 === 1 ? 'rgb(214 74 8 / .2)' : 'rgb(255 178 62 / .26)'
      g.beginPath()
      g.ellipse(Math.sin(a) * r, -Math.cos(a) * r, s * 1.5, s * (0.35 + Math.min(0.6, depth)), a, 0, 7)
      g.fill()
    }
    g.restore()
    for (let i = 0; i < 520; i++) {
      const a = (i / 520 - 0.5) * 1.6
      const l = 0.012 + rnd(i, 20) * 0.036
      g.strokeStyle = i % 2 ? 'rgb(255 196 92 / .8)' : 'rgb(255 130 34 / .75)'
      g.lineWidth = 0.005
      const lean = a + (rnd(i, 21) - 0.5) * 0.012
      g.beginPath()
      g.moveTo(Math.sin(a) * (RS - 0.01), -Math.cos(a) * (RS - 0.01))
      g.lineTo(Math.sin(lean) * (RS + l), -Math.cos(lean) * (RS + l))
      g.stroke()
    }
  })

  const fnt = (w: number, s: number) => `${w} ${s}px Archivo, sans-serif`
  const big = R > 220
  const small = big ? 16 : 14
  const label = (g: G, s: string, px: number, py: number, al: CanvasTextAlign, c = PEN, back = '') => {
    g.font = fnt(500, small)
    g.textAlign = al
    g.textBaseline = 'middle'
    if (back) (g.strokeStyle = back), (g.lineWidth = 4), (g.lineJoin = 'round'), g.strokeText(s, px, py)
    g.fillStyle = c
    g.fillText(s, px, py)
  }

  /** The Sun, and her as a speck, a thread, a woman. */
  const near = (g: G, v: View) => {
    const { z } = v
    const r = R0 * Math.exp(Math.log(RS / R0) * lim(z / 0.5))
    const gap = mix(0.0575 * r, O.y * -1 + RIMY, ease((z - 0.32) / 0.4))
    const phi = Math.PI * ease((z - 0.1) / 0.42)
    const w = ease(z / 0.46)
    const dir = { x: Math.sin(phi), y: Math.cos(phi) }
    const S = { x: -v.gx - w * (r + gap) * dir.x, y: -v.gy + O.y * w - w * (r + gap) * dir.y }
    const P = { x: S.x + (r + gap) * dir.x, y: S.y + (r + gap) * dir.y }
    const warm = ease((z - 0.24) / 0.3)
    g.fillStyle = '#4a1605'
    g.fillRect(-R - 20, -R - 20, R * 2 + 40, R * 2 + 40)
    if (warm > 0) {
      g.globalAlpha = warm
      ground(g, v, S)
      g.globalAlpha = 1
    }
    g.save()
    g.translate(S.x * R, S.y * R)
    if (z < 0.5) {
      const halo = g.createRadialGradient(0, 0, r * R * 0.96, 0, 0, r * R * 1.32)
      halo.addColorStop(0, 'rgb(255 150 50 / .55)')
      halo.addColorStop(1, 'rgb(255 120 30 / 0)')
      g.fillStyle = halo
      g.beginPath(); g.arc(0, 0, r * R * 1.32, 0, 7); g.fill()
      g.save()
      g.rotate(-phi)
      g.drawImage(disc, -r * R, -r * R, r * R * 2, r * R * 2)
      g.restore()
    }
    const pk = ease((z - 0.32) / 0.17)
    if (pk > 0) {
      g.globalAlpha = pk
      g.rotate(Math.PI - phi)
      const s = r / RS
      g.scale(s, s)
      g.drawImage(pole, -HX * R, -(HT + RS) * R, HX * 2 * R, (HT + HB) * R)
      g.globalAlpha = 1
    }
    g.restore()
    // the real size of the Earth beside it
    if (v.earth > 0 && z < 0.2) {
      const a = v.earth * (1 - ease(z / 0.16))
      const [ex, ey] = [S.x + r * 0.95 * Math.cos(0.9) + 0.13, S.y - r * 0.95 * Math.sin(0.9) - 0.1]
      g.globalAlpha = a
      g.fillStyle = '#9fd4ff'
      g.beginPath(); g.arc(ex * R, ey * R, Math.max(1.3, (r * R) / 109), 0, 7); g.fill()
      g.strokeStyle = '#ffdcb0'
      g.lineWidth = 1
      g.beginPath(); g.arc(ex * R, ey * R, 8, 0, 7); g.stroke()
      g.beginPath(); g.moveTo(ex * R - 4, ey * R - 8); g.lineTo(ex * R - 12, ey * R - 26); g.stroke()
      label(g, T.earth[v.L], 0, (ey * R) - 38, 'center', '#ffe6c6')
      g.globalAlpha = 1
    }
    // her
    const b = Math.exp(-(1 - z) * 17.5)
    g.save()
    g.translate(P.x * R, P.y * R)
    g.rotate(Math.PI - phi)
    // at the scale of the ruler, until the ruler is of no more use
    const thread = z < 0.8 ? (0.6 * 34) / kmAt(z) : Math.min(2.6, 0.6 * Math.exp((z - 0.8) * 17.5))
    const tk = 1 - ease((z - 0.9) / 0.07)
    if (tk > 0) {
      const len = Math.max(thread * R, 5)
      const q = g.createLinearGradient(0, 0, 0, -len)
      q.addColorStop(0, '#fff3c4')
      q.addColorStop(0.75, '#ffdf8c')
      q.addColorStop(1, 'rgb(255 223 140 / 0)')
      g.globalAlpha = tk
      g.strokeStyle = q
      g.lineCap = 'round'
      const n = z > 0.8 ? 5 : 1
      for (let i = 0; i < n; i++) {
        g.lineWidth = z < 0.5 ? 2.6 : 1.7
        g.beginPath()
        g.moveTo(0, 0)
        g.quadraticCurveTo((i - (n - 1) / 2) * 4, -len * 0.5, (i - (n - 1) / 2) * 11 * ease((z - 0.8) / 0.1) + Math.sin(v.t * 0.7) * len * 0.02, -len)
        g.stroke()
      }
      const spark = 1 - ease((thread * R - 5) / 22)
      if (spark > 0) {
        g.globalAlpha = tk * spark
        const gl = g.createRadialGradient(0, -2, 0, 0, -2, 13)
        gl.addColorStop(0, 'rgb(255 244 200 / .95)')
        gl.addColorStop(1, 'rgb(255 230 150 / 0)')
        g.fillStyle = gl
        g.beginPath(); g.arc(0, -2, 13, 0, 7); g.fill()
      }
      g.globalAlpha = 1
    }
    if (z > 0.7) figure(g, UNIT * R * b, { limbs: v.limbs, nod: 0, t: v.t, sway: v.sway, hair: z > 0.88 ? mix(260, 172, ease((z - 0.94) / 0.06)) : 0, fade: z > 0.94, lean: leans(v), far: b < 0.3 })
    g.restore()
    ruler(g, v)
  }

  const kmAt = (z: number) => z < 0.5 ? 994000 * Math.exp(-Math.log(994000 / 130500) * (z / 0.5)) : 130500 * Math.exp(-Math.log(130500 / 34) * lim((z - 0.5) / 0.3))
  /** A bar that keeps its size while what it measures shrinks. */
  const ruler = (g: G, v: View) => {
    const { z } = v
    const a = v.earth * (1 - ease((z - 0.86) / 0.05))
    if (a <= 0) return
    const km = kmAt(z)
    const step = 10 ** Math.floor(Math.log10(km) - 1)
    const n = z >= 0.8 ? 34 : Math.round(km / step) * step
    const [w, y] = [0.6 * R, R * 0.8]
    const dark = z > 0.4
    const c = dark ? '#2a0d04' : '#ffe6c6'
    g.globalAlpha = a
    g.strokeStyle = c
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(-w / 2, y - 6); g.lineTo(-w / 2, y + 6)
    g.moveTo(-w / 2, y); g.lineTo(w / 2, y)
    g.moveTo(w / 2, y - 6); g.lineTo(w / 2, y + 6)
    g.stroke()
    g.font = fnt(650, big ? 22 : 17)
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.fillStyle = c
    g.fillText(`${n.toLocaleString(v.L)} km`, 0, y - 13)
    g.globalAlpha = 1
  }

  /** The light of the Sun, fading into plate glass. */
  const ground = (g: G, v: View, sun?: P2) => {
    const c = sun ? { x: sun.x * R, y: (sun.y - RS + 0.53) * R } : { x: -v.cx * R, y: (0.95 - v.cy) * R }
    const far = 12 * R
    const q = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, far)
    for (const [r, col] of [[0.3, '#ffa03c'], [1.1, '#f57a24'], [1.7, '#ef7a33'], [2.3, '#f0a06a'], [3, '#f1caa6'], [4, '#ebe2d0'], [5.6, '#dce6e5'], [12, '#bccfd9']] as [number, string][]) q.addColorStop(r / 12, col)
    g.fillStyle = q
    g.fillRect(-R - 20, -R - 20, R * 2 + 40, R * 2 + 40)
  }

  const chart = (g: G, v: View) => {
    const S = (p: P2) => ({ x: (p.x - v.cx) * R, y: (p.y - v.cy) * R })
    const away = Math.hypot(v.cx - O.x, v.cy - O.y)
    ground(g, v)
    if (v.cy > -2.8 && Math.abs(v.cx) < 3.3) g.drawImage(pole, (-HX - v.cx) * R, (RIMY - HT - v.cy) * R, HX * 2 * R, (HT + HB) * R)
    if (v.expo > 0) {
      g.fillStyle = `rgb(24 44 54 / ${0.13 * v.expo})`
      g.fillRect(-R, -R, R * 2, R * 2)
    }
    const o = S(O)
    // the orbits, as rings on the chart
    g.strokeStyle = PEN
    g.lineWidth = 1
    ORBITS.forEach((b) => {
      if (Math.abs(b.d - away) > 1.05) return
      g.globalAlpha = 0.3
      g.beginPath(); g.arc(o.x, o.y, b.d * R, 0, 7); g.stroke()
    })
    g.globalAlpha = 1
    // stars
    const all = [...v.marks.map((m) => m.l), ...v.limbs]
    // no star sits on a word
    const boxes: { x: number; y: number; w: number }[] = []
    g.font = fnt(500, small)
    const words = v.limbs.filter((l) => l.k >= 1).flatMap((l) => {
      const m = v.marks.find((q) => q.l === l)
      const n = { x: Math.sin((l.th * Math.PI) / 180), y: Math.cos((l.th * Math.PI) / 180) }
      return ORBITS.filter((b) => !m || b.d <= m.d - 0.25).flatMap((b) => {
        const s = S(along(l, b.d))
        if (Math.hypot(s.x, s.y) > R * 1.5) return []
        const flat = Math.abs(n.x) < 0.3
        const text = `${b.name[v.L]} · ${b.far[v.L]}`
        const w = g.measureText(text).width / 2
        const q = { s, n, flat, text, x: s.x + (flat ? 0 : 16 + w), y: s.y + (flat ? 26 : 10 * Math.sign(n.y || 1)), w: w + 6 }
        boxes.push(q)
        return [q]
      })
    })
    const C = 0.4
    for (let i = Math.floor((v.cx - 1) / C); i <= (v.cx + 1) / C; i++) for (let j = Math.floor((v.cy - 1) / C); j <= (v.cy + 1) / C; j++) for (let n = 0; n < 5; n++) {
      const q = i * 71 + j * 977 + n * 13
      const p = { x: (i + rnd(q, 1)) * C, y: (j + rnd(q, 2)) * C }
      const r = Math.hypot(p.x - O.x, p.y - O.y)
      if (r > EDGE - 0.05) continue
      const deep = n > 1
      const a = ease((r - 1.35) / 1.1) * (deep ? v.expo : 1)
      if (a < 0.02 || Math.hypot(p.x - v.cx, p.y - v.cy) > 1.02) continue
      if (all.some((l) => { const f = offLine(l, p); return f.d > 0 && f.off < 0.06 })) continue
      const s = S(p)
      if (boxes.some((b) => Math.abs(s.x - b.x) < b.w && Math.abs(s.y - b.y) < 13)) continue
      const m = rnd(q, 3)
      g.globalAlpha = a * (deep ? 0.55 : 0.9)
      g.fillStyle = '#1b1614'
      g.beginPath(); g.arc(s.x, s.y, deep ? 0.8 : 0.9 + m ** 4 * 2.6 * (big ? 1.25 : 1), 0, 7); g.fill()
    }
    g.globalAlpha = 1
    // off the chart
    if (away > EDGE - 1.1) {
      g.fillStyle = '#efe9da'
      g.beginPath(); g.rect(-R - 5, -R - 5, R * 2 + 10, R * 2 + 10); g.moveTo(o.x + EDGE * R, o.y); g.arc(o.x, o.y, EDGE * R, 0, 7, true); g.fill('evenodd')
      g.strokeStyle = PEN
      for (const [d, w] of [[0, 2.4], [0.055, 1]]) (g.lineWidth = w), g.beginPath(), g.arc(o.x, o.y, (EDGE + d) * R, 0, 7), g.stroke()
      const at = Math.atan2(v.cy - O.y, v.cx - O.x)
      g.lineWidth = 1
      g.beginPath()
      for (let k = Math.round((at * 180) / Math.PI) - 7, e = k + 14; k <= e; k++) {
        const a = (k * Math.PI) / 180
        const l = k % 5 ? 0.05 : 0.1
        g.moveTo(o.x + Math.cos(a) * EDGE * R, o.y + Math.sin(a) * EDGE * R)
        g.lineTo(o.x + Math.cos(a) * (EDGE - l) * R, o.y + Math.sin(a) * (EDGE - l) * R)
      }
      g.stroke()
    }
    // the lines, from the tip of the finger
    v.limbs.forEach((l, i) => {
      if (l.k < 1) return
      const m = v.marks.find((q) => q.l === l)
      const r = reach(l)
      const tip = { x: O.x + r.tx * UNIT, y: O.y + r.ty * UNIT }
      const old = !m
      const end = old ? 14 : m.found ? m.d - 0.06 : v.stub ? 1.45 : m.d - 0.06
      const [a, b] = [S(tip), S(along(l, end))]
      g.strokeStyle = old ? '#6b3a1e' : PEN
      g.lineCap = 'round'
      for (let q = 0; q < (old ? 3 : 1); q++) {
        g.globalAlpha = old ? 0.5 : 0.85
        g.lineWidth = old ? 1.1 : 1.5
        g.beginPath(); g.moveTo(a.x + q * 0.8, a.y); g.lineTo(b.x + (q - 1) * 5 * (old ? 1 : 0), b.y); g.stroke()
      }
      g.globalAlpha = 1
      // whoever watched before went over this line again, and signed it with the year
      if (old && i === 0) for (const [d, y] of [[4.2, '1949'], [5.7, '1958'], [7.1, '1974'], [8.5, '1991'], [9.75, '2003']] as [number, string][]) {
        const s = S(along(l, d))
        if (Math.hypot(s.x, s.y) < R * 1.4) label(g, y, s.x - 14, s.y, 'right', '#6b3a1e')
      }
      if (old && i === 0 && away > EDGE - 1.2) {
        const s = S(along(l, EDGE + 0.3))
        label(g, T.edge[v.L], s.x + 18, s.y, 'left')
      }
    })
    for (const q of words) {
      g.strokeStyle = PEN
      g.lineWidth = 1.5
      g.beginPath(); g.moveTo(q.s.x - q.n.x * 8, q.s.y - q.n.y * 8); g.lineTo(q.s.x + q.n.x * 8, q.s.y + q.n.y * 8); g.stroke()
      // a name is written only where all of it fits, and out of the way of the exposure
      const far = Math.max(Math.hypot(q.x - q.w, q.y), Math.hypot(q.x + q.w, q.y))
      const near = Math.hypot(Math.max(0, Math.abs(q.x) - q.w), q.y)
      const a = g.globalAlpha
      g.globalAlpha = a * lim((R - 8 - far) / 14) * (near < 66 ? 1 - lim(v.expo * 6) : 1)
      label(g, q.text, q.x, q.y, 'center')
      g.globalAlpha = a
    }
    if (v.comet) comet(g, S(v.comet), v)
    for (const m of v.marks) if (m.l.k >= 1) mark(g, S(m.at), m, v)
    // her, if she is still in the picture
    if (away < 3.4) {
      g.save()
      g.translate(o.x, o.y)
      figure(g, UNIT * R, { limbs: v.limbs, nod: v.nod, t: v.t, sway: v.sway, hair: 172, fade: true, lean: leans(v), far: false })
      g.restore()
    }
    reticle(g, v, away)
  }

  const comet = (g: G, s: P2, v: View) => {
    if (Math.hypot(s.x, s.y) > R * 1.9) return
    const p = v.comet!
    const a = Math.atan2(p.y - O.y, p.x - O.x)
    g.save()
    g.translate(s.x, s.y)
    g.rotate(a)
    const u = R * 0.052
    for (let i = 0; i < 15; i++) {
      const k = i / 14 - 0.5
      const q = g.createLinearGradient(0, 0, u * 14, 0)
      q.addColorStop(0, `rgb(27 22 20 / ${0.16 + v.expo * 0.06})`)
      q.addColorStop(1, 'rgb(27 22 20 / 0)')
      g.fillStyle = q
      g.beginPath()
      g.moveTo(-u * 0.4, k * u)
      g.quadraticCurveTo(u * 5, k * u * 2.6 - u * 0.4, u * (10 + rnd(i, 40) * 4), k * u * 6.5 - u * 1.4)
      g.lineTo(u * (10 + rnd(i, 40) * 4), k * u * 6.5 - u * 0.7)
      g.quadraticCurveTo(u * 5, k * u * 2.6 + u * 0.3, 0, k * u + u * 0.5)
      g.fill()
    }
    const q = g.createRadialGradient(0, 0, 0, 0, 0, u * 1.9)
    q.addColorStop(0, '#1b1614')
    q.addColorStop(0.34, 'rgb(27 22 20 / .85)')
    q.addColorStop(1, 'rgb(27 22 20 / 0)')
    g.fillStyle = q
    g.beginPath(); g.arc(0, 0, u * 1.9, 0, 7); g.fill()
    g.restore()
  }

  /** What she points at: a dot like the others, until the plate has had light for long enough. */
  const mark = (g: G, s: P2, m: Mark, v: View) => {
    if (Math.hypot(s.x, s.y) > R * 1.3) return
    const e = m.found ? 1 : v.expo
    const a = ((m.l.th + 68) * Math.PI) / 180
    const w = big ? 5.5 : 4.4
    const len = e * (big ? 34 : 25)
    const dash = (p: P2, l: number, ang: number, al = 1) => {
      g.globalAlpha = al
      g.strokeStyle = '#1b1614'
      g.lineCap = 'round'
      g.lineWidth = w
      g.beginPath(); g.moveTo(p.x - Math.cos(ang) * l * 0.5, p.y + Math.sin(ang) * l * 0.5); g.lineTo(p.x + Math.cos(ang) * l * 0.5 + 0.01, p.y - Math.sin(ang) * l * 0.5); g.stroke()
      g.globalAlpha = 1
    }
    const wob = (r: number, k: number) => {
      g.strokeStyle = PEN
      g.lineWidth = 1.8
      g.beginPath()
      for (let i = 0; i <= 44 * k; i++) {
        const t = i / 40 * 6.283 - 1.3
        const q = r + Math.sin(t * 2 + 1) * 1.8 + (i / 44) * 2.5
        g.lineTo(s.x + Math.cos(t) * q, s.y + Math.sin(t) * q * 0.94)
      }
      g.stroke()
    }
    if (!v.cross || !m.found) {
      dash(s, len, a)
      if (m.found) wob(big ? 36 : 28, 1)
      return
    }
    // two years of plates, one on top of the other
    const flip = Math.cos((m.l.th * Math.PI) / 180) < 0 ? -1 : 1
    const E = { x: -0.64 * flip, y: -0.02 }
    const at = (k: number): P2 => ({ x: s.x + E.x * R * k, y: s.y + (E.y * k - Math.max(0, k - 0.34) ** 1.8 * 1.25) * R })
    g.setLineDash([3, 7])
    g.strokeStyle = PEN
    g.lineWidth = 1.4
    g.beginPath(); g.moveTo(s.x + E.x * 60, s.y + E.y * 60); g.lineTo(s.x + E.x * R, s.y + E.y * R); g.stroke()
    g.setLineDash([])
    const c = { x: s.x + E.x * R, y: s.y + E.y * R }
    g.beginPath(); g.moveTo(c.x - 7, c.y); g.lineTo(c.x + 7, c.y); g.moveTo(c.x, c.y - 7); g.lineTo(c.x, c.y + 7); g.stroke()
    g.beginPath(); g.arc(c.x, c.y, 11, 0, 7); g.stroke()
    label(g, T.hit[v.L], c.x, c.y + 27, 'center')
    const N = 11
    for (let i = 0; i <= N; i++) {
      const k = i / N
      if (k > v.trail) break
      const p = at(k)
      const p2 = at(k + 0.02)
      const ang = Math.atan2(-(p2.y - p.y), p2.x - p.x)
      const last = (i + 1) / N > v.trail
      dash(p, last ? (big ? 17 : 13) : big ? 12 : 5, ang, last ? 1 : 0.42)
      // the tug: a small box that never touches the rock
      if (last && k > 0.3 && k < 0.97) {
        g.strokeStyle = '#c2410c'
        g.lineWidth = 2
        g.strokeRect(p.x - 5, p.y - 26, 10, 8)
        g.beginPath(); g.moveTo(p.x - 12, p.y - 22); g.lineTo(p.x + 12, p.y - 22); g.stroke()
      }
    }
    wob(big ? 36 : 28, 1)
  }

  const reticle = (g: G, v: View, away: number) => {
    const a = ease((away - 0.7) / 0.5)
    if (a > 0 && !v.cross) {
      g.globalAlpha = a * 0.75
      g.strokeStyle = PEN
      g.lineWidth = 1.2
      const [r0, r1] = [big ? 52 : 40, big ? 84 : 62]
      g.beginPath()
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.moveTo(x * r0, y * r0), g.lineTo(x * r1, y * r1)
      g.stroke()
      g.globalAlpha = 1
    }
    if (v.expo > 0.01) {
      g.strokeStyle = '#c2410c'
      g.lineWidth = 4
      g.lineCap = 'butt'
      g.beginPath(); g.arc(0, 0, big ? 52 : 40, -1.571, -1.571 + 6.283 * Math.min(1, v.expo)); g.stroke()
    }
  }

  const ring = (g: G, v: View) => {
    g.strokeStyle = '#17110e'
    g.lineWidth = 11
    g.beginPath(); g.arc(0, 0, R + 4, 0, 7); g.stroke()
    g.strokeStyle = '#4c3a30'
    g.lineWidth = 1.5
    g.beginPath(); g.arc(0, 0, R + 7, 0, 7); g.stroke()
    // a brass pointer on the ring keeps the way back
    const away = Math.hypot(v.cx - O.x, v.cy - O.y)
    if (v.z >= 1 && away > 1.25) {
      g.save()
      g.rotate(Math.atan2(O.y - v.cy, O.x - v.cx))
      g.fillStyle = '#f39a2c'
      g.beginPath(); g.moveTo(R + 10, 0); g.lineTo(R - 13, -7); g.lineTo(R - 13, 7); g.fill()
      g.restore()
    }
  }

  return (g: G, v: View) => {
    g.save()
    g.beginPath()
    g.arc(0, 0, R, 0, 7)
    g.clip()
    if (v.z < 1) near(g, v)
    else chart(g, v)
    g.restore()
    ring(g, v)
  }
}
