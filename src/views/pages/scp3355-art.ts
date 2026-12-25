// SCP-3355: the shelter, the city, the depot and the committee's hands, all drawn to the size they are given.
// Cold concrete, kraft paper, an ice grey screen with navy ink. One red thing on the whole page: the last ribbon.
import type { Look } from './scp3355-lines'

export const INK = '#17264d'
export const ICE = '#dfe7ea'
const n = (v: number) => (Math.round(v * 10) / 10).toString()
export const rnd = (i: number) => {
  const q = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return q - Math.floor(q)
}
const R = (x: number, y: number, w: number, h: number, f: string, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${f}" ${more}/>`
const P = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}" ${more}/>`
const S = (d: string, s: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${n(w)}" ${more}/>`
const C = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${more}/>`
const Q = (p: number[], f: string, more = '') => P(`M${p.map((v, i) => `${n(v)}${i % 2 ? (i < p.length - 1 ? 'L' : '') : ' '}`).join('')}z`, f, more)
const many = (k: number, f: (i: number) => string) => Array.from({ length: Math.max(0, Math.floor(k)) }, (_, i) => f(i)).join('')
export interface Rect { x: number; y: number; w: number; h: number }

// ------------------------------------------------------------------ the shelter
export interface Lay { tall: boolean; open: Rect; cab: Rect; mon: Rect; scr: Rect; desk: Rect; pan: Rect; lev: { x: number; y: number; r: number }; note: Rect; floor: number }
/** Where everything stands. The page puts its buttons on the same numbers. */
export function lay(W: number, H: number, tall: boolean): Lay {
  if (tall) {
    const floor = H * 0.93
    const mw = Math.min(W - 40, H * (H < 720 ? 0.42 : 0.46), 430)
    const mh = mw * 0.66
    const mon = { x: (W - mw) / 2, y: Math.max(H * 0.375, 270), w: mw, h: mh }
    const desk = { x: mon.x - 12, y: mon.y + mh + 10, w: mw + 24, h: H - mon.y - mh - 10 }
    const pan = { x: desk.x + 12, y: desk.y + 22, w: desk.w - 24, h: Math.min(desk.h - 34, 210) }
    return { tall, floor, mon, desk, pan, open: { x: W * 0.06, y: H * 0.115, w: W * 0.27, h: H * 0.21 }, cab: { x: mon.x - 12, y: mon.y - 34, w: mw + 24, h: H }, scr: { x: mon.x + mw * 0.07, y: mon.y + mh * 0.08, w: mw * 0.86, h: mh * 0.8 }, lev: { x: pan.x + pan.w / 2, y: pan.y + pan.h * 0.52, r: Math.min(92, pan.h * 0.48) }, note: { x: mon.x + mw - 158, y: mon.y - 42, w: 150, h: 62 } }
  }
  const floor = H * 0.88
  const mw = Math.min(W * 0.33, H * 0.56)
  const mh = mw * 0.72
  const cx = W * 0.735
  const mon = { x: cx - mw / 2, y: H * 0.135, w: mw, h: mh }
  const desk = { x: cx - mw * 0.66, y: mon.y + mh + 16, w: mw * 1.32, h: floor - mon.y - mh - 16 + H * 0.03 }
  const pan = { x: desk.x + 34, y: desk.y + 34, w: desk.w - 68, h: Math.min(desk.h - 58, 250) }
  return { tall, floor, mon, desk, pan, open: { x: W * 0.385, y: H * 0.2, w: W * 0.115, h: floor - H * 0.2 }, cab: { x: cx - mw * 0.8, y: H * 0.06, w: mw * 1.6, h: floor - H * 0.06 }, scr: { x: mon.x + mw * 0.07, y: mon.y + mh * 0.08, w: mw * 0.86, h: mh * 0.8 }, lev: { x: pan.x + pan.w / 2, y: pan.y + pan.h * 0.52, r: Math.min(108, pan.h * 0.46) }, note: { x: mon.x + mw - 186, y: mon.y - 34, w: 210, h: 82 } }
}
const FR = [1, 0.66, 0.44, 0.3, 0.2, 0.14]
export const SECTORS = FR.length - 1
export function shelter(W: number, H: number, l: Lay): string {
  const o = l.open
  const vx = o.x + o.w * 0.5
  const vy = o.y + o.h * 0.46
  const fr = (k: number) => [vx + (o.x - vx) * k, vy + (o.y - vy) * k, vx + (o.x + o.w - vx) * k, vy + (o.y + o.h - vy) * k]
  // the corridor, one stretch of light after the other
  const hall = many(SECTORS, (i) => {
    const [a, b, c, d] = fr(FR[i])
    const [e, f, g, h] = fr(FR[i + 1])
    const m = (a + c) / 2
    const lw = (c - a) * 0.26
    const lx = (g - e) * 0.26
    return Q([a, b, c, b, g, f, e, f], '#a9b2b4') + Q([a, d, c, d, g, h, e, h], '#8f999c') + Q([a, b, e, f, e, h, a, d], '#b7c0c1') + Q([c, b, g, f, g, h, c, d], '#a3adaf')
      + Q([m - lw * 0.86, b + (f - b) * 0.24, m + lw * 0.86, b + (f - b) * 0.24, m + lx * 1.1, b + (f - b) * 0.78, m - lx * 1.1, b + (f - b) * 0.78], '#fdfffb')
      + Q([m - lw * 1.6, d - (d - h) * 0.2, m + lw * 1.6, d - (d - h) * 0.2, m + lx * 1.6, d - (d - h) * 0.8, m - lx * 1.6, d - (d - h) * 0.8], '#c5cdcd')
      + S(`M${n(a)} ${n(b + (d - b) * 0.62)}L${n(e)} ${n(f + (h - f) * 0.62)}M${n(c)} ${n(b + (d - b) * 0.62)}L${n(g)} ${n(f + (h - f) * 0.62)}`, '#2f4668', 3)
      + Q([a, b, c, b, c, d, a, d], '#0a1122', `class="nk-off" data-s="${i}" fill-rule="evenodd"`).replace('z"', `zM${n(e)} ${n(f)}L${n(e)} ${n(h)}L${n(g)} ${n(h)}L${n(g)} ${n(f)}z"`)
  })
  const [e, f, g, h] = fr(FR[SECTORS])
  const door = R(e, f, g - e, h - f, '#7d898e') + R(e + (g - e) * 0.16, f + (h - f) * 0.1, (g - e) * 0.68, (h - f) * 0.9, '#d8e0df') + R(e, f, g - e, h - f, '#0a1122', `class="nk-off" data-s="${SECTORS}"`)
  // concrete: boards, seams, tie holes, a water line
  const sx = l.tall ? W / 2.4 : W / 7
  const sy = l.tall ? H / 6 : H / 4.4
  // no holes behind the words on the wall
  const inText = (x: number, y: number) => (l.tall ? x > W * 0.37 && y < H * 0.34 : x > W * 0.035 && x < W * 0.34 && y > H * 0.22 && y < H * 0.68)
  const seams = many(W / sx + 1, (i) => S(`M${n(i * sx + 14)} 0V${n(l.floor)}`, '#8b9699', 1.5, 'opacity=".55"')) + many(l.floor / sy, (i) => S(`M0 ${n(i * sy + sy * 0.4)}H${n(W)}`, '#8b9699', 1.5, 'opacity=".5"'))
    + many((W / sx + 1) * (l.floor / sy), (i) => { const c = Math.floor(W / sx + 1); const x = (i % c) * sx + 14; const y = Math.floor(i / c) * sy + sy * 0.4; return [[-22, 22], [22, 22], [-22, sy - 22], [22, sy - 22]].map(([p, q]) => (inText(x + p, y + q) ? '' : C(x + p, y + q, 3.2, '#7f8a8d'))).join('') })
    + many(46, (i) => R(rnd(i) * W, rnd(i + 90) * l.floor, 2 + rnd(i + 5) * 5, 1.6 + rnd(i + 8) * 2.5, '#98a3a5', 'opacity=".8"'))
  const wall = `<linearGradient id="nk3355w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7b0b2"/><stop offset=".35" stop-color="#bcc4c5"/><stop offset="1" stop-color="#a4aeb0"/></linearGradient>`
  const room = P(`M0 0H${n(W)}V${n(l.floor)}H0zM${n(o.x)} ${n(o.y)}V${n(o.y + o.h)}H${n(o.x + o.w)}V${n(o.y)}z`, 'url(#nk3355w)', 'fill-rule="evenodd"')
  const lip = Q([o.x - 9, o.y - 9, o.x, o.y, o.x, o.y + o.h, o.x - 9, o.y + o.h], '#8a9598') + Q([o.x - 9, o.y - 9, o.x + o.w + 9, o.y - 9, o.x + o.w, o.y, o.x, o.y], '#7c878b') + Q([o.x + o.w + 9, o.y - 9, o.x + o.w, o.y, o.x + o.w, o.y + o.h, o.x + o.w + 9, o.y + o.h], '#cfd6d5')
  const ground = R(0, l.floor, W, H - l.floor, '#87918f') + R(0, l.floor, W, 5, '#6d7779') + (l.tall ? R(o.x - 9, o.y + o.h, o.w + 18, 7, '#6d7779') : '')
  const pipes = l.tall ? '' : R(0, H * 0.068, W * 0.36, 11, '#93a0a4') + R(0, H * 0.068 + 11, W * 0.36, 4, '#6f7b80') + R(0, H * 0.1, W * 0.36, 7, '#5f7288') + many(4, (i) => R(W * 0.05 + i * W * 0.095, H * 0.06, 9, H * 0.052, '#75828a'))
  return `<defs>${wall}<clipPath id="nk3355c"><path clip-rule="evenodd" d="M0 0H${n(W)}V${n(l.floor)}H0zM${n(o.x - 9)} ${n(o.y - 9)}V${n(o.y + o.h)}H${n(o.x + o.w + 9)}V${n(o.y - 9)}z"/></clipPath><radialGradient id="nk3355g"><stop offset="0" stop-color="#dfe9ee" stop-opacity=".62"/><stop offset="1" stop-color="#dfe9ee" stop-opacity="0"/></radialGradient></defs>${hall}${door}<g>${room}<g clip-path="url(#nk3355c)">${seams}</g>${pipes}${lip}${ground}</g>${machine(l)}
    <rect class="nk-off is-room" x="0" y="0" width="${n(W)}" height="${n(H)}" fill="#0a1122"/>
    <circle class="nk-glow" cx="${n(l.scr.x + l.scr.w / 2)}" cy="${n(l.scr.y + l.scr.h / 2)}" r="${n(l.scr.w * 1.25)}" fill="url(#nk3355g)"/>
    ${R(l.scr.x, l.scr.y, l.scr.w, l.scr.h, '#26323a', 'rx="9"')}<g class="nk-tube">${R(l.scr.x, l.scr.y, l.scr.w, l.scr.h, ICE, 'rx="9"')}</g>`
}
/** The computer: a cabinet as tall as the wall, a screen in the middle and a desk with one panel. */
function machine(l: Lay): string {
  const { cab: c, mon: m, desk: d, pan: p } = l
  const u = m.w / 470
  const drives = (x: number, w: number, y0: number, y1: number) => many((y1 - y0) / (74 * u), (i) => {
    const y = y0 + i * 74 * u
    return R(x, y, w, 64 * u, '#8796a0') + R(x, y, w, 3 * u, '#c4ced2') + R(x + w * 0.12, y + 24 * u, w * 0.76, 9 * u, '#27343f') + R(x + w * 0.62, y + 40 * u, w * 0.26, 11 * u, '#63737e') + `<rect class="nk-led" style="--d:${n(rnd(i + x) * 3)}s" x="${n(x + w * 0.12)}" y="${n(y + 42 * u)}" width="${n(9 * u)}" height="${n(6 * u)}" fill="${INK}"/>`
  })
  const side = l.tall ? '' : drives(c.x + 16 * u, m.x - c.x - 34 * u, c.y + 60 * u, d.y - 40 * u) + drives(m.x + m.w + 18 * u, c.x + c.w - m.x - m.w - 34 * u, c.y + 60 * u, d.y - 40 * u)
  return R(c.x + 12, c.y + 12, c.w, c.h, '#5c676b', 'opacity=".38"') + R(c.x, c.y, c.w, c.h, '#a3b0b7') + R(c.x, c.y, c.w, 7, '#d0d9dc') + R(c.x + c.w - 7, c.y, 7, c.h, '#7b8a93')
    + many((c.w * 0.5) / 15, (i) => R(c.x + c.w * (l.tall ? 0.03 : 0.25) + i * 15, c.y + 20 * (l.tall ? 0.6 : 1), 7, l.tall ? 14 : 24 * u, '#5d6c76')) + side
    // the screen's own box
    + R(m.x + 6, m.y + 9, m.w, m.h, '#53626b', 'rx="18" opacity=".5"') + R(m.x, m.y, m.w, m.h, '#c9d2d5', 'rx="16"') + R(m.x + 5, m.y + 5, m.w - 10, m.h * 0.05, '#e4eaeb', 'rx="6"') + R(m.x + m.w * 0.045, m.y + m.h * 0.055, m.w * 0.91, m.h * 0.85, '#8a99a1', 'rx="14"')
    + `<text x="${n(m.x + m.w * 0.07)}" y="${n(m.y + m.h * 0.965)}" font-family="Archivo" font-weight="800" font-size="${n(17 * Math.max(0.8, u))}" fill="${INK}">A-7550</text>` + many(3, (i) => R(m.x + m.w * 0.8 + i * 20 * u, m.y + m.h * 0.93, 11 * u, 10 * u, i ? '#8a99a1' : INK, 'rx="2"'))
    // the desk
    + Q([d.x + 14, d.y, d.x + d.w - 14, d.y, d.x + d.w, d.y + 18, d.x, d.y + 18], '#dbe2e3') + R(d.x, d.y + 18, d.w, d.h, '#b4bfc4') + R(d.x, d.y + 18, d.w, 4, '#8595a0') + R(p.x, p.y, p.w, p.h, '#8696a1', 'rx="10"') + R(p.x + 4, p.y + 5, p.w - 8, p.h - 9, '#93a3ad', 'rx="8"')
}
/** The big switch, pivot at 0,0, pointing right when level. */
export const lever = (r: number) => R(-14, -11, r * 0.8, 22, '#dfe6e8', 'rx="6"') + R(-14, 3, r * 0.8, 8, '#a5b2b9', 'rx="4"') + R(r * 0.68, -23, r * 0.44, 46, INK, 'rx="12"') + R(r * 0.68 + 7, -17, r * 0.44 - 14, 8, '#3d5284', 'rx="4"') + C(0, 0, 22, '#6b7c87') + C(0, 0, 13, '#cfd8dc') + S('M-7 -7L7 7', '#5c6c77', 4)
/** Keys in four rows; `down` is told by a class on the group. */
export function keyboard(w: number, h: number): string {
  const rows = [12, 11, 10, 7]
  const g = Math.max(3, w / 130)
  const kh = (h - g * 5) / 4
  let i = 0
  return R(0, 0, w, h, '#5e6e7a', 'rx="9"') + rows.map((k, r) => {
    const wide = r === 3
    const kw = (w - g * (rows[0] + 1)) / rows[0]
    let px = g + (r === 1 ? kw * 0.5 : r === 2 ? kw : 0)
    return many(k, (c) => {
      const cw = wide ? (c === 3 ? kw * 5 + g * 4 : (w - g * 8 - kw * 5 - g * 4) / 6) : kw
      const s = `<g class="nk-k" data-k="${i++}">${R(px, g + r * (kh + g), cw, kh, '#aab7be', 'rx="5"')}${R(px, g + r * (kh + g), cw, kh * 0.84, '#e6ecee', 'rx="5"')}${wide ? '' : R(px + cw * 0.3, g + r * (kh + g) + kh * 0.24, cw * 0.32, Math.max(2, kh * 0.09), '#7c8c9b', 'rx="1"')}</g>`
      px += cw + g
      return s
    })
  }).join('')
}

// ------------------------------------------------------------------ the city, in ink on the screen
export type Mark = 'fire' | 'ward' | 'beat' | 'warn'
export interface Plan { svg: string; road: number; ends: Record<Mark, { d: string; x: number; y: number }>; base: [number, number] }
export function plan(W: number, H: number): Plan {
  const g = H * 0.66
  const u = Math.min(W / 760, H / 520, 1.25)
  const st = `stroke="${INK}" stroke-width="${n(Math.max(1.6, 2.4 * u))}" stroke-linejoin="round"`
  const at: Record<Mark, number> = { fire: 0.15, ward: 0.39, beat: 0.63, warn: 0.87 }
  const far = many(W / (30 * u) + 1, (i) => { const h = (70 + rnd(i) * 190) * u; const w = (24 + rnd(i + 40) * 22) * u; return R(i * 30 * u - 8, g - h, w, h, '#cdd8dd') })
  const mid = many(W / (56 * u) + 1, (i) => {
    const h = (50 + rnd(i + 7) * 120) * u
    const w = (40 + rnd(i + 31) * 14) * u
    const x = i * 56 * u
    return R(x, g - h, w, h, ICE, st.replace(/width="[^"]+"/, 'width="1.5"') + ' stroke-opacity=".5"') + many(Math.floor(h / (17 * u)) - 1, (r) => many(3, (c) => (rnd(i * 31 + r * 7 + c) > 0.42 ? R(x + (7 + c * 12) * u, g - h + (9 + r * 17) * u, 5 * u, 7 * u, INK, 'opacity=".3"') : '')))
  })
  const block = (x: number, w: number, h: number, more: string) => R(x - (w / 2) * u, g - h * u, w * u, h * u, ICE, st) + more
  const T = (k: Mark, body: (x: number) => string) => `<g data-m="${k}">${body(W * at[k])}</g>`
  const fire = T('fire', (x) => block(x, 92, 62, R(x - 34 * u, g - 40 * u, 68 * u, 40 * u, '#eef3f4', st) + S(`M${n(x - 34 * u)} ${n(g - 27 * u)}h${n(68 * u)}M${n(x - 34 * u)} ${n(g - 14 * u)}h${n(68 * u)}`, INK, 1.4)) + R(x + 22 * u, g - 118 * u, 24 * u, 118 * u, ICE, st) + P(`M${n(x + 17 * u)} ${n(g - 118 * u)}h${n(34 * u)}l${n(-17 * u)} ${n(-20 * u)}z`, INK) + C(x + 34 * u, g - 100 * u, 5 * u, INK))
  const ward = T('ward', (x) => block(x, 104, 124, many(4, (r) => many(4, (c) => (c === 1 || c === 2) && r < 2 ? '' : R(x - (42 - c * 23) * u, g - (110 - r * 25) * u, 13 * u, 14 * u, INK, 'opacity=".42"'))) + R(x - 20 * u, g - 114 * u, 40 * u, 40 * u, '#eef3f4', st) + P(`M${n(x - 5 * u)} ${n(g - 108 * u)}h${n(10 * u)}v${n(9 * u)}h${n(9 * u)}v${n(10 * u)}h${n(-9 * u)}v${n(9 * u)}h${n(-10 * u)}v${n(-9 * u)}h${n(-9 * u)}v${n(-10 * u)}h${n(9 * u)}z`, INK)))
  const beat = T('beat', (x) => block(x, 98, 58, many(5, (i) => R(x - (38 - i * 18) * u, g - 44 * u, 5 * u, 44 * u, INK))) + P(`M${n(x - 56 * u)} ${n(g - 58 * u)}h${n(112 * u)}l${n(-56 * u)} ${n(-28 * u)}z`, ICE, st) + P(`M${n(x - 7 * u)} ${n(g - 76 * u)}h${n(14 * u)}v${n(7 * u)}q0 ${n(6 * u)} ${n(-7 * u)} ${n(9 * u)}q${n(-7 * u)} ${n(-3 * u)} ${n(-7 * u)} ${n(-9 * u)}z`, INK))
  const warn = T('warn', (x) => S(`M${n(x - 18 * u)} ${n(g)}L${n(x - 7 * u)} ${n(g - 132 * u)}M${n(x + 18 * u)} ${n(g)}L${n(x + 7 * u)} ${n(g - 132 * u)}` + [0, 1, 2, 3].map((i) => `M${n(x - (17 - i * 2.7) * u)} ${n(g - (14 + i * 31) * u)}L${n(x + (14 - i * 2.5) * u)} ${n(g - (44 + i * 30) * u)}`).join(''), INK, 2.6 * u) + P(`M${n(x)} ${n(g - 146 * u)}l${n(-30 * u)} ${n(-14 * u)}v${n(36 * u)}zM${n(x)} ${n(g - 146 * u)}l${n(30 * u)} ${n(-14 * u)}v${n(36 * u)}z`, INK) + R(x - 9 * u, g - 156 * u, 18 * u, 24 * u, ICE, st))
  // under the street: the shelter and four wires
  const base: [number, number] = [W * 0.5, H * 0.955]
  const ends = {} as Plan['ends']
  ;(Object.keys(at) as Mark[]).forEach((k, i) => {
    const x = W * at[k]
    const y = H * (0.8 + (i === 1 || i === 2 ? 0.055 : 0))
    const bx = base[0] + (i - 1.5) * 16 * u
    ends[k] = { d: `M${n(bx)} ${n(base[1] - 20 * u)}V${n(y)}H${n(x)}V${n(g + 9 * u)}`, x, y: H * 0.748 }
  })
  const soil = R(0, g, W, H - g, '#cbd5d9') + many(60, (i) => R(rnd(i + 3) * W, g + 26 * u + rnd(i + 70) * (H - g), 7 * u, 2, '#aebdc4')) + R(0, g, W, 17 * u, '#eef3f4') + S(`M0 ${n(g)}H${n(W)}M0 ${n(g + 17 * u)}H${n(W)}`, INK, 2) + S(`M0 ${n(g + 8.5 * u)}H${n(W)}`, INK, 1.5, `stroke-dasharray="${n(12 * u)} ${n(12 * u)}" opacity=".4"`)
  const wires = (Object.keys(ends) as Mark[]).map((k) => S(ends[k].d, INK, 2.2, `class="nk-wire" data-w="${k}" opacity=".45"`)).join('')
  const bunker = P(`M${n(base[0] - 62 * u)} ${n(H)}v${n(-34 * u)}q0 ${n(-14 * u)} ${n(14 * u)} ${n(-14 * u)}h${n(96 * u)}q${n(14 * u)} 0 ${n(14 * u)} ${n(14 * u)}v${n(34 * u)}z`, INK) + R(base[0] - 24 * u, H - 34 * u, 48 * u, 26 * u, ICE, 'rx="3"')
  const locks = (Object.keys(ends) as Mark[]).map((k) => { const { x, y } = ends[k]; return `<g class="nk-lockd" data-l="${k}" transform="translate(${n(x)} ${n(y)}) scale(${n(Math.max(0.8, u))})"><g>${S('M-8 -4v-8a8 8 0 0 1 16 0v8', INK, 4)}${R(-13, -5, 26, 21, INK, 'rx="3"')}${C(0, 4, 3, ICE)}${R(-1.2, 4, 2.4, 7, ICE)}</g></g>` }).join('')
  return { road: g + 8.5 * u, base, ends, svg: `${far}${mid}${fire}${ward}${beat}${warn}${soil}${wires}${bunker}${locks}` }
}
/** A delivery van from the side, going right. */
export const van = `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M3 4h36v27H3z" fill="${INK}"/><path d="M39 11h11l9 10v10H39z" fill="#eef3f4" stroke="${INK}" stroke-width="2.5"/><path d="M43 14h6l5 7H43z" fill="${INK}"/><path d="M12 11h18v13H12zM21 11v13" fill="#d2a873" stroke="#eef3f4" stroke-width="1.8"/><circle cx="14" cy="32" r="6" fill="#dfe7ea" stroke="${INK}" stroke-width="4"/><circle cx="47" cy="32" r="6" fill="#dfe7ea" stroke="${INK}" stroke-width="4"/></svg>`

// ------------------------------------------------------------------ the depot, from above
const KRAFT = '#cda270', KD = '#b0834f', KL = '#dcb789', TAPE = '#e6cfa4'
/** A box seen from the ceiling, w by h pixels. */
export function parcel(look: Look, w: number, h: number, seed: number): string {
  const s = Math.min(w, h)
  const speck = many(14, (i) => R(rnd(seed + i) * w * 0.94, rnd(seed + i + 50) * h * 0.94, 2 + rnd(i) * 5, 1.2, KD, 'opacity=".5"'))
  const base = R(0, 0, w, h, KRAFT, 'rx="3"') + P(`M0 3a3 3 0 0 1 3-3H${n(w - 3)}a3 3 0 0 1 3 3L${n(w - 7)} 7H7z`, KL) + P(`M${n(w)} 3V${n(h - 3)}a3 3 0 0 1-3 3L${n(w - 7)} ${n(h - 7)}V7z`, KD) + P(`M${n(w - 3)} ${n(h)}H3a3 3 0 0 1-3-3L7 ${n(h - 7)}H${n(w - 7)}z`, '#b98d59')
  if (look === 'bag') {
    const zig = many(w / 12, (i) => `${i ? 'L' : 'M'}${n((i * w) / Math.floor(w / 12) + 3)} ${i % 2 ? 3 : 9}`)
    return P(`M6 8Q2 ${n(h / 2)} 7 ${n(h - 6)}Q${n(w / 2)} ${n(h + 2)} ${n(w - 6)} ${n(h - 7)}Q${n(w - 1)} ${n(h / 2)} ${n(w - 6)} 7Q${n(w / 2)} 2 6 8z`, '#d3ab7a') + speck + R(5, 6, w - 10, h * 0.13, '#bd9160') + S(zig, '#8f6a3e', 2) + S(`M${n(w * 0.1)} ${n(h * 0.92)}Q${n(w * 0.3)} ${n(h * 0.8)} ${n(w * 0.26)} ${n(h * 0.66)}M${n(w * 0.93)} ${n(h * 0.34)}Q${n(w * 0.8)} ${n(h * 0.42)} ${n(w * 0.84)} ${n(h * 0.56)}M${n(w * 0.6)} ${n(h * 0.93)}Q${n(w * 0.66)} ${n(h * 0.86)} ${n(w * 0.8)} ${n(h * 0.9)}`, '#b58a59', 3, 'stroke-linecap="round"')
  }
  if (look === 'crate') {
    const k = 5
    return R(0, 0, w, h, '#a87c4a') + many(k, (i) => R(3, (i * h) / k + 1.5, w - 6, h / k - 3, i % 2 ? '#d1a878' : '#c89c69') + S(`M${n(w * 0.12)} ${n((i * h) / k + h / k / 2)}q${n(w * 0.2)} -4 ${n(w * 0.4)} 0t${n(w * 0.36)} 1`, '#a87c4a', 1.4, 'opacity=".7"')) + [0.045, 0.875].map((q) => R(w * q, 0, w * 0.08, h, '#ba8d5b') + many(k, (i) => C(w * (q + 0.04), (i * h) / k + h / k / 2, 2.4, '#5f4526'))).join('')
  }
  if (look === 'flat') return base + R(0, h * 0.44, w, h * 0.1, TAPE) + R(w * 0.13, 0, w * 0.045, h, INK, 'opacity=".85"') + R(w * 0.82, 0, w * 0.045, h, INK, 'opacity=".85"') + speck + many(2, (i) => P(`M${n(w * 0.9)} ${n(h * (0.13 + i * 0.1))}l${n(s * 0.03)} ${n(s * 0.045)}h${n(-s * 0.06)}z`, '#6e5230'))
  if (look === 'twine') return base + speck + many(2, (i) => S(i ? `M0 ${n(h * 0.8)}H${n(w)}` : `M${n(w * 0.84)} 0V${n(h)}`, '#8a6a40', 4) + S(i ? `M0 ${n(h * 0.8)}H${n(w)}` : `M${n(w * 0.84)} 0V${n(h)}`, '#f0dfbd', 3, 'stroke-dasharray="5 3"')) + S(`M${n(w * 0.84)} ${n(h * 0.8)}q-15 -18 -19 -4t19 4q17 -15 18 -2t-18 2l-9 15M${n(w * 0.84)} ${n(h * 0.8)}l8 14`, '#e9d5ae', 3.2, 'stroke-linecap="round"')
  return base + R(w * 0.45, 0, w * 0.1, h, TAPE) + S(`M${n(w * 0.5)} 0V${n(h)}`, '#b98d59', 1.4) + speck + P(`M${n(w * 0.45)} ${n(h)}l${n(w * 0.02)} -5 ${n(w * 0.02)} 5 ${n(w * 0.02)} -5 ${n(w * 0.02)} 5 ${n(w * 0.02)} -5z`, KRAFT)
}
/** The only red thing here: a ribbon that ties itself. */
export const ribbon = (w: number, h: number) => `<svg class="nk-rib" viewBox="0 0 ${n(w)} ${n(h)}" aria-hidden="true">${S(`M${n(w * 0.2)} 0V${n(h)}`, '#c8242f', 13, 'pathLength="1"')}${S(`M0 ${n(h * 0.24)}H${n(w)}`, '#c8242f', 13, 'pathLength="1"')}<g transform="translate(${n(w * 0.2)} ${n(h * 0.24)})"><g class="nk-bow">${P('M0 0C-14 -34 -48 -34 -46 -10C-45 8 -18 8 0 0zM0 0C14 -34 48 -34 46 -10C45 8 18 8 0 0z', '#d92f3a')}${P('M0 0C-10 -20 -34 -22 -35 -11C-34 -1 -14 2 0 0zM0 0C10 -20 34 -22 35 -11C34 -1 14 2 0 0z', '#9d1722')}${S('M-4 4Q-16 22 -30 30M4 4Q14 24 27 33', '#d92f3a', 11)}${R(-10, -9, 20, 18, '#e8505a', 'rx="6"')}</g></g></svg>`
/** The inspector from above: a cap, two shoulders, a clipboard. Head towards the top. */
export const inspector = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><ellipse cx="7" cy="12" rx="50" ry="26" fill="#0d1830" opacity=".28"/><path d="M-46 6Q-48 -16 -22 -17H22Q48 -16 46 6Q44 22 22 21H-22Q-44 22 -46 6z" fill="#34517f"/><path d="M-22 -17L0 4L22 -17z" fill="#dfe7ea"/><path d="M-39 -2Q-42 -34 -17 -43M39 -2Q42 -34 19 -43" fill="none" stroke="#28406a" stroke-width="16" stroke-linecap="round"/><rect x="-21" y="-58" width="42" height="31" rx="2" fill="#9a7446"/><rect x="-17" y="-55" width="34" height="25" fill="#fbfcfa"/><path d="M-12 -49h24M-12 -43h18M-12 -37h22" stroke="#8796a0" stroke-width="2.4"/><circle cx="-19" cy="-42" r="7.500" fill="#b98660"/><circle cx="21" cy="-42" r="7.500" fill="#b98660"/><path d="M22 -46L13 -31" stroke="#17264d" stroke-width="3.500" stroke-linecap="round"/><circle r="19" fill="#b98660"/><path d="M-18 -3Q0 -40 18 -3z" fill="#1d3057"/><circle cy="2" r="18.500" fill="#28406a"/><path d="M0 2V-16M0 2L15 12M0 2L-15 12" stroke="#1d3057" stroke-width="2"/><circle cy="2" r="3" fill="#dfe7ea"/></svg>`

// ------------------------------------------------------------------ the night, far away
export interface Night { svg: string; own: [number, number][] }
/** `own`: the windows of the addresses. The others are lit in six quarters. */
export function night(W: number, H: number, own: number, tall: boolean): Night {
  const g = H * (tall ? 0.9 : 0.88)
  const u = tall ? Math.min(W / 420, H / 760) : Math.min(W / 1300, H / 820)
  const row = (step: number, lo: number, hi: number, fill: string, seed: number, win: number) => {
    let s = ''
    const all: [number, number][] = []
    for (let i = -1; i * step * u < W; i++) {
      const w = step * u * (0.8 + rnd(seed + i) * 0.36)
      // the middle is taller, the sides go down to the houses
      const hill = Math.exp(-(((i * step * u) / W - 0.56) ** 2) / 0.075)
      const h = (lo + (hi - lo) * hill * (0.5 + rnd(seed + i + 60) * 0.6)) * u
      const x = i * step * u + rnd(seed + i + 20) * 8 * u
      s += R(x, g - h, w, h + H, fill)
      const t = rnd(seed + i + 33)
      if (h < lo * u * 1.5) s += P(`M${n(x - 5 * u)} ${n(g - h)}h${n(w + 10 * u)}l${n(-w / 2 - 5 * u)} ${n(-22 * u)}z`, fill) + R(x - 5 * u, g - h - 1, w + 10 * u, 3 * u, '#dfe7ea', 'opacity=".5"')
      else s += (t > 0.78 ? S(`M${n(x + w / 2)} ${n(g - h)}v${n(-34 * u)}`, fill, 3 * u) : t > 0.5 ? R(x + w * 0.24, g - h - 13 * u, w * 0.4, 14 * u, fill) : '') + R(x, g - h, w, 3 * u, '#dfe7ea', 'opacity=".42"')
      const cw = 12 * u, ch = 16 * u
      const cols = Math.floor((w - 10 * u) / cw)
      for (let r = 0; r < Math.floor((h - 14 * u) / ch); r++) for (let c = 0; c < cols; c++) {
        const wx = x + 7 * u + c * cw
        const wy = g - h + 12 * u + r * ch
        if (wx < 8 || wx > W - 14 || rnd(seed * 3 + i * 57 + r * 13 + c * 5) < 1 - win) continue
        all.push([wx, wy])
      }
    }
    return { s, all }
  }
  const back = row(62, 120, 470, '#1f3465', 11, 0.1)
  const mid = row(78, 84, 330, '#182a55', 47, 0.24)
  const front = row(66, 44, 150, '#101d40', 83, 0.3)
  const mine: [number, number][] = []
  const pool = front.all.concat(mid.all).filter(([x, y]) => x > W * 0.06 && x < W * 0.94 && y < g - 26 * u)
  for (let i = 0; mine.length < own && i < 400; i++) {
    const p = pool[Math.floor(rnd(i * 7 + 3) * pool.length)]
    if (p && mine.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > W * (tall ? 0.13 : 0.07))) mine.push(p)
  }
  const taken = new Set(mine.map(String))
  const lights = (a: [number, number][], q: number) => a.filter((p, i) => i % 6 === q && !taken.has(String(p))).map(([x, y]) => `M${n(x)} ${n(y)}h${n(6 * u)}v${n(8.5 * u)}h${n(-6 * u)}z`).join('')
  const lit = (a: [number, number][], o: number) => many(6, (q) => P(lights(a, q), '#f3c98b', `class="nk-qt" data-q="${q}" style="--o:${o}"`))
  const sky = `<linearGradient id="nk3355n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1c40"/><stop offset=".62" stop-color="#2c4478"/><stop offset="1" stop-color="#5c749f"/></linearGradient>`
  return { own: mine, svg: `<defs>${sky}</defs>${R(0, 0, W, H, 'url(#nk3355n)')}${back.s}${lit(back.all, 0.5)}${mid.s}${lit(mid.all, 0.72)}${front.s}${lit(front.all, 0.9)}${P(`M0 ${n(g - 4 * u)}Q${n(W * 0.25)} ${n(g - 22 * u)} ${n(W * 0.5)} ${n(g - 5 * u)}T${n(W)} ${n(g - 12 * u)}V${n(H)}H0z`, '#c9d5e2')}${P(`M0 ${n(g + 22 * u)}Q${n(W * 0.3)} ${n(g + 2 * u)} ${n(W * 0.62)} ${n(g + 26 * u)}T${n(W)} ${n(g + 16 * u)}V${n(H)}H0z`, '#e6edf2')}${mine.map(([x, y], i) => `<g class="nk-own" data-i="${i}">${C(x + 3 * u, y + 4 * u, 34 * u, '#ffd89b', 'opacity=".2"')}${C(x + 3 * u, y + 4 * u, 17 * u, '#ffd89b', 'opacity=".32"')}${R(x - 1.5 * u, y - 2 * u, 9 * u, 12.5 * u, '#ffe9bd')}</g>`).join('')}` }
}

// ------------------------------------------------------------------ the committee
const SLEEVE: [string, string, string][] = [['#f4f6f5', '#c9d3d6', '#b98660'], ['#2c3f6b', '#f4f6f5', '#efc9a8'], ['#8b99a3', '#dfe7ea', '#6b4027'], ['#5b6d86', '#f4f6f5', '#c98a62'], ['#f4f6f5', '#c9d3d6', '#8d5a3b'], ['#c4a072', '#f4f6f5', '#e2b08a'], ['#3b4a55', '#dfe7ea', '#d9a27c'], ['#f4f6f5', '#c9d3d6', '#a87453']]
/** Forearm and open palm; 0,0 is the wrist, 100 units from wrist to fingertip. */
export function arm(i: number): string {
  const [coat, cuff, skin] = SLEEVE[i % 8]
  const dark = '#0d1830'
  const f = (x: number, y: number, l: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})">${R(-6.2, -l, 12.4, l + 12, skin, 'rx="6.2"')}</g>`
  return P('M-26 460L-21 24Q0 15 21 24L26 460z', coat) + P('M6 20Q15 20 21 24L26 460H10z', dark, 'opacity=".12"') + R(-20, 12, 40, 16, cuff, 'rx="4"') + P('M-13 18L-15 -4Q-24 -20 -22 -42Q0 -52 22 -42Q25 -18 15 -4L13 18z', skin)
    + f(-16, -40, 36, -9) + f(-5.4, -43, 44, -2.5) + f(5.6, -43, 41, 3.5) + f(16.4, -39, 31, 10) + `<g transform="translate(-19 -18) rotate(-46)">${R(-6.8, -32, 13.6, 42, skin, 'rx="6.8"')}</g>` + S('M-14 -26Q0 -18 15 -30M-10 -10Q-4 -22 -12 -34', dark, 1.6, 'opacity=".22" stroke-linecap="round"')
}
export const face = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="58" fill="${INK}"/><circle r="51" fill="#fbfcfa"/>${many(12, (i) => `<path d="M0 -46V${i % 3 ? -40 : -35}" stroke="${INK}" stroke-width="${i % 3 ? 3 : 5}" transform="rotate(${i * 30})"/>`)}<path d="M0 7V-24" stroke="${INK}" stroke-width="6" stroke-linecap="round" transform="rotate(${360 - 6})"/><path d="M0 9V-37" stroke="${INK}" stroke-width="4" stroke-linecap="round" transform="rotate(${348})"/><g class="nk-sec"><path d="M0 14V-42" stroke="#6b87b8" stroke-width="2.600" stroke-linecap="round"/></g><circle r="4.500" fill="${INK}"/></svg>`
