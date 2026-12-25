// SCP-168 in ink and dots: the lettering of her screen (5 × 7, with the accents Portuguese needs), the storage room, the
// corridor, and the street she asked for. Scenes are strings of SVG in pixels; what moves carries data-j.
import type { Lang } from '../../i18n'

const n = (v: number) => String(Math.round(v * 10) / 10)
export const R = (x: number, y: number, w: number, h: number, f: string, r = 0, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${f}"${r ? ` rx="${r}"` : ''}${more ? ` ${more}` : ''}/>`
export const C = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${more ? ` ${more}` : ''}/>`
export const E = (x: number, y: number, a: number, b: number, f: string, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${more ? ` ${more}` : ''}/>`
export const P = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}"${more ? ` ${more}` : ''}/>`
export const S = (d: string, s: string, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more ? ` ${more}` : ''}/>`
export const G = (t: string, s: string, j = '') => `<g${j ? ` data-j="${j}"` : ''}${t ? ` transform="${t}"` : ''}>${s}</g>`
const many = (k: number, f: (i: number) => string) => Array.from({ length: Math.max(0, Math.floor(k)) }, (_, i) => f(i)).join('')
const words = (x: number, y: number, t: string, s: number, f: string, more = '') => `<text x="${n(x)}" y="${n(y)}" font-family="Archivo" font-weight="800" font-size="${s}" fill="${f}" text-anchor="middle"${more ? ` ${more}` : ''}>${t}</text>`

// ------------------------------------------------------------------ her letters
const F: Record<string, string> = {
  A: '0e11111f111111', B: '1e11111e11111e', C: '0e11101010110e', D: '1e11111111111e', E: '1f10101e10101f', F: '1f10101e101010', G: '0e11101711110f', H: '1111111f111111', I: '0e04040404040e', J: '0702020202120c', K: '11121418141211', L: '1010101010101f', M: '111b1515111111', N: '11111915131111', O: '0e11111111110e', P: '1e11111e101010', Q: '0e11111115120d', R: '1e11111e141211', S: '0f10100e01011e', T: '1f040404040404', U: '1111111111110e', V: '11111111110a04', W: '11111115151b11', X: '11110a040a1111', Y: '11110a04040404', Z: '1f01020408101f',
  0: '0e11131519110e', 1: '040c040404040e', 2: '0e11010204081f', 3: '1f02040201110e', 4: '02060a121f0202', 5: '1f101e0101110e', 6: '0608101e11110e', 7: '1f010204080808', 8: '0e11110e11110e', 9: '0e11110f01020c',
  '.': '00000000000c0c', ',': '0000000c0c0408', '?': '0e110102040004', '÷': '0004001f000400', '×': '00110a040a1100', '−': '0000001f000000', '+': '0004041f040400', '=': '00001f001f0000', ' ': '00000000000000', _: '0000000000001f',
}
/** Two rows over a letter; the cedilla goes under it. */
const MARK: Record<string, [string, number, number]> = { Á: ['A', 2, 4], É: ['E', 2, 4], Í: ['I', 2, 4], Ó: ['O', 2, 4], Ú: ['U', 2, 4], À: ['A', 8, 4], Â: ['A', 4, 10], Ê: ['E', 4, 10], Ô: ['O', 4, 10], Ã: ['A', 13, 22], Õ: ['O', 13, 22] }
export const rows = (ch: string): number[] => {
  const m = MARK[ch]
  const g = F[m ? m[0] : ch === 'Ç' ? 'C' : ch] ?? F['?']
  const r = [m ? m[1] : 0, m ? m[2] : 0]
  for (let i = 0; i < 14; i += 2) r.push(parseInt(g.slice(i, i + 2), 16))
  r.push(ch === 'Ç' ? 4 : 0)
  return r
}
/** Breaks a sentence the way a narrow screen does. */
export const wrap = (t: string, cols: number): string[] => {
  if (t.includes('\n')) return t.split('\n').flatMap((q) => wrap(q, cols))
  const out: string[] = []
  for (const w of t.split(' ')) {
    const last = out.length - 1
    if (out.length && `${out[last]} ${w}`.length <= cols) out[last] += ` ${w}`
    else out.push(w)
  }
  return out
}
export interface Shown { text: string; n: number; right?: string; cur?: number; dot?: number; dead?: boolean }
export interface Lcd { fit(): void; draw(s: Shown): void }
/** A real dot screen: every dot is there, lit or not. */
export function lcd(cv: HTMLCanvasElement, cols: number, lines: number): Lcd {
  // two dots of margin on every side
  const nx = cols * 6 + 3
  const ny = lines * 10 + 4
  let q = 2
  let last: Shown = { text: '', n: 0 }
  const g = cv.getContext('2d')!
  const draw = (s: Shown) => {
    last = s
    g.fillStyle = s.dead ? '#8b9058' : '#a9b069'
    g.fillRect(0, 0, cv.width, cv.height)
    const put = (c: number, r: number, on: string) => {
      g.fillStyle = on
      g.fillRect((c + 2) * q, (r + 1) * q, q - 1, q - 1)
    }
    if (!s.dead) for (let r = -1; r < ny - 1; r++) for (let c = -2; c < nx - 2; c++) put(c, r, 'rgb(60 72 24 / 0.05)')
    if (s.dead) return
    const cell = (ch: string, col: number, line: number) => {
      rows(ch).forEach((b, r) => {
        for (let c = 0; c < 5; c++) if (b & (16 >> c)) put(col * 6 + c, line * 10 + r, '#1f260e')
      })
    }
    const all = wrap(s.text, cols)
    let left = s.n
    // only the part already written decides how far it has rolled up
    const shown: string[] = []
    for (const l of all) {
      if (left <= 0) break
      shown.push(l.slice(0, left))
      left -= l.length + 1
    }
    const from = Math.max(0, shown.length - (s.right !== undefined && shown.length >= lines ? lines - 1 : lines))
    shown.slice(from).forEach((l, i) => [...l].forEach((ch, c) => cell(ch, c, i)))
    if (s.right !== undefined) [...s.right].forEach((ch, c) => cell(ch, cols - s.right!.length + c, lines - 1))
    if (s.cur !== undefined && s.cur > 0) {
      const l = shown[shown.length - 1] ?? ''
      cell('_', Math.min(cols - 1, l.length), Math.max(0, Math.min(lines, shown.length) - 1))
    }
    if (s.dot !== undefined) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(Math.round(s.dot * (nx - 6)) + a, (lines - 1) * 10 + 5 + b, '#1f260e')
  }
  return {
    draw,
    fit() {
      const w = cv.clientWidth
      if (!w) return
      // whole dots, drawn larger than they are shown, so none of them comes out thinner
      q = Math.max(5, Math.ceil((w * Math.min(3, devicePixelRatio || 1) * 1.6) / nx))
      cv.width = nx * q
      cv.height = ny * q
      draw(last)
    },
  }
}

// ------------------------------------------------------------------ colours of the light
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mixc = (a: number[], b: number[], k: number) => `#${a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('')}`
/** The same drawing in another light. */
export const tint = (s: string, to: string, k: number) => (k <= 0 ? s : s.replace(/#[0-9a-f]{6}/g, (c) => mixc(hex(c), hex(to), k)))
/** What she is not looking at: no colour at all, only where things are. */
export const dull = (s: string) =>
  s.replace(/#[0-9a-f]{6}/g, (c) => {
    const [r, g, b] = hex(c)
    return mixc([66, 62, 78], [158, 152, 166], Math.min(1, (r * 0.3 + g * 0.59 + b * 0.11) / 235))
  })

// ------------------------------------------------------------------ the name inside the cover
const ERIC = ['M20 12C14 10 7 14 8 21C9 25 14 26 17 25C10 25 5 30 7 37C9 43 17 43 22 38', 'M31 23L33 41M32 31C34 25 39 23 43 25', 'M52 24L53 41M51 15L52 16', 'M76 27C71 22 63 25 62 33C62 41 70 43 76 38']
export const carved = `<svg viewBox="0 0 84 52" aria-hidden="true">${G('translate(.9 1.1)', ERIC.map((d) => S(d, '#c9c4b2', 2.1)).join(''))}${ERIC.map((d) => S(d, '#3e3b33', 2)).join('')}${G('translate(-.3 -.3)', ERIC.map((d) => S(d, '#5d5949', 0.7)).join(''))}</svg>`

// ------------------------------------------------------------------ furniture
export const clockArt = (r: number, stopped = false) => {
  const tick = many(12, (i) => G(`rotate(${i * 30})`, R(-r * 0.03, -r * 0.88, r * 0.06, r * (i % 3 ? 0.1 : 0.2), '#2c2620')))
  const a = stopped ? [312, 143] : [0, 0]
  return C(r * 0.06, r * 0.1, r * 1.12, '#000000', 'opacity=".22"') + C(0, 0, r * 1.12, '#5b4a3c') + C(0, 0, r, '#f3ead6') + tick
    + G(stopped ? `rotate(${a[0]})` : '', R(-r * 0.05, -r * 0.52, r * 0.1, r * 0.62, '#2c2620', 1), stopped ? '' : 'ch')
    + G(stopped ? `rotate(${a[1]})` : '', R(-r * 0.035, -r * 0.78, r * 0.07, r * 0.9, '#2c2620', 1), stopped ? '' : 'cm')
    + (stopped ? '' : G('', R(-r * 0.015, -r * 0.8, r * 0.03, r * 0.98, '#c2492f'), 'cs')) + C(0, 0, r * 0.07, '#2c2620')
}
const boxes = (x: number, y: number, w: number, k: number, seed: number) => {
  let s = ''
  let at = x + 6 * k
  for (let i = 0; at < x + w - 34 * k; i++) {
    const bw = (34 + ((i * 17 + seed * 7) % 22)) * k
    const bh = (24 + ((i * 11 + seed * 5) % 18)) * k
    const c = ['#8a6a48', '#6f7a72', '#9a7a52', '#7b5f56'][(i + seed) % 4]
    s += R(at, y - bh, bw, bh, c) + R(at, y - bh, bw, 5 * k, '#000000', 0, 'opacity=".18"') + R(at + bw * 0.3, y - bh * 0.62, bw * 0.4, bh * 0.28, '#d8c9a8')
    at += bw + 7 * k
  }
  return s
}
const shelves = (x: number, w: number, y0: number, y1: number, k: number, seed: number) => {
  const step = 78 * k
  return many((y1 - y0) / step, (i) => boxes(x, y1 - i * step - 8 * k, w, k, seed + i) + R(x, y1 - i * step - 8 * k, w, 6 * k, '#4e4038')) + R(x, y0, 5 * k, y1 - y0, '#4e4038') + R(x + w - 5 * k, y0, 5 * k, y1 - y0, '#4e4038')
}
/** Formica: pale mint, with the little boomerangs it had. */
const fleck = (x0: number, x1: number, y0: number, y1: number, k: number) =>
  many(((x1 - x0) * (y1 - y0)) / (5200 * k * k), (i) => {
    const a = Math.abs(Math.sin(i * 12.99 + 4.1) * 43758.5) % 1
    const b = Math.abs(Math.sin(i * 78.2 + 1.7) * 23421.6) % 1
    return G(`translate(${n(x0 + (x1 - x0) * a)} ${n(y0 + (y1 - y0) * b)}) rotate(${Math.round(a * 360)}) scale(${n(k * (0.7 + b * 0.5))})`, S('M-6 3Q0 -5 6 3', i % 3 ? '#8fae9f' : '#e39a78', 1.6))
  })
const bulb = (x: number, y0: number, y: number, k: number) => S(`M${n(x)} ${n(y0)}V${n(y)}`, '#241c1a', 2.4 * k) + R(x - 6 * k, y, 12 * k, 13 * k, '#241c1a', 2) + G('', C(x, y + 25 * k, 13 * k, '#fff1bd'), 'bulb')

/** Room 185-D. `flip`: the morning after, with the table on its back. */
export function store(W: number, H: number, k: number, tall: boolean, flip: boolean): string {
  const fl = H * (flip ? (tall ? 0.44 : 0.52) : 0.66)
  const cx = W * (tall ? 0.5 : 0.5)
  let s = R(0, 0, W, fl, '#7d6552') + R(0, fl, W, H - fl, '#5a4a45') + R(0, fl - 9 * k, W, 9 * k, '#4a3b38')
  if (!tall) s += shelves(W * 0.015, W * 0.2, H * 0.17, fl, k, 1) + shelves(W * 0.8, W * 0.2, H * 0.34, fl, k, 4)
  else s += shelves(-W * 0.1, W * 0.42, fl - 96 * k, fl, k, 2) + shelves(W * 0.72, W * 0.42, fl - 96 * k, fl, k, 5)
  if (!flip) {
    const b = H * (tall ? 0.52 : 0.56)
    const x0 = W * (tall ? -0.06 : 0.2)
    const x1 = W * (tall ? 1.06 : 0.8)
    const spread = W * (tall ? 0.2 : 0.14)
    s += P(`M${n(x0)} ${n(b)}H${n(x1)}L${n(x1 + spread)} ${H}H${n(x0 - spread)}z`, '#b9cbb8') + G('', fleck(Math.max(0, x0), Math.min(W, x1), b + 14, H, k)) + R(x0, b - 3 * k, x1 - x0, 5 * k, '#e4e6de')
    s += E(W * 0.5, H - 20, 190 * k, 20 * k, '#1c2a26', 'opacity=".34"')
  } else {
    // the slab lies on its face, and its four legs point at the lamp
    const tx = W * (tall ? 0.56 : 0.7)
    const ty = fl + (tall ? 30 : 60) * k
    const w = (tall ? 150 : 250) * k
    const legs = (x: number, y: number, h: number, a: number) => G(`translate(${n(x)} ${n(y)}) rotate(${a})`, R(-4.5 * k, -h, 9 * k, h, '#8b9190', 2) + R(-4.5 * k, -h, 3 * k, h, '#c6cbc8', 2) + R(-6 * k, -h - 6 * k, 12 * k, 8 * k, '#2b2624', 2))
    s += E(tx, ty + 46 * k, w * 1.12, 26 * k, '#1d1515', 'opacity=".4"')
      + legs(tx - w * 0.68, ty - 18 * k, 118 * k, -3) + legs(tx + w * 0.62, ty - 18 * k, 118 * k, 5)
      + P(`M${n(tx - w * 0.8)} ${n(ty - 26 * k)}L${n(tx + w * 0.78)} ${n(ty - 26 * k)}L${n(tx + w)} ${n(ty + 34 * k)}H${n(tx - w)}z`, '#a5835c') + S(`M${n(tx - w * 0.62)} ${n(ty - 12 * k)}H${n(tx + w * 0.6)}L${n(tx + w * 0.74)} ${n(ty + 20 * k)}H${n(tx - w * 0.76)}z`, '#7f6244', 5 * k)
      + R(tx - w, ty + 34 * k, w * 2, 8 * k, '#dfe2da') + R(tx - w, ty + 42 * k, w * 2, 5 * k, '#93ab9d')
      + legs(tx - w * 0.86, ty + 26 * k, 146 * k, -6) + legs(tx + w * 0.86, ty + 26 * k, 146 * k, 3)
      + G(`translate(${n(W * (tall ? 0.72 : 0.12))} ${n(fl + (tall ? 190 : 110) * k)}) rotate(-14) scale(1 .62)`, R(0, 0, 96 * k, 118 * k, '#efe6d0') + many(4, (i) => R(12 * k, (18 + i * 17) * k, (i % 2 ? 48 : 70) * k, 5 * k, '#7d8a9c')))
      + E(W * 0.4, H - 26, (tall ? 124 : 170) * k, 14 * k, '#1a1212', 'opacity=".45"')
  }
  const bx = tall ? cx + (flip ? 0 : 8) : cx - W * 0.02
  const by = tall ? 66 : H * 0.05
  return s + bulb(bx, 0, by, k) + `<defs><radialGradient id="cq-pool" gradientUnits="userSpaceOnUse" cx="${n(bx)}" cy="${n(by + 25 * k)}" r="${n(Math.max(W, H) * 0.78)}"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".75"/><stop offset=".14" stop-color="#ffd592" stop-opacity=".3"/><stop offset=".42" stop-color="#2a1720" stop-opacity=".3"/><stop offset="1" stop-color="#160d18" stop-opacity=".86"/></radialGradient></defs>` + R(0, 0, W, H, 'url(#cq-pool)')
}

// ------------------------------------------------------------------ the corridor, in units: 300 from ceiling to floor
const doorArt = (x: number, plate: string, o: { glass?: string; ajar?: boolean } = {}) =>
  R(x - 52, -222, 104, 222, '#8a5140') + G('', R(x - 45, -215, 90, 215, '#d9825f') + R(x - 45, -215, 90, 6, '#b9674a') + R(x - 22, -186, 44, 54, o.glass ?? '#33303a', 2) + S(`M${x - 14} -140L${x + 2} -180M${x - 4} -138L${x + 14} -182`, '#ffffff', 2, 'opacity=".16"') + R(x - 34, -96, 68, 70, '#c26f50', 2) + C(x + 34, -104, 5, '#e8d9a8') + R(x + 31, -112, 6, 24, '#c9b77c', 2), o.ajar ? 'ajar' : '')
  + R(x - 26, -252, 52, 20, '#fbf5e4', 1) + words(x, -236.5, plate, 14, '#38302c')
/** The man at the door, about sixty, with a newspaper he has read before. */
export const guardArt = (x: number, cups = 1) =>
  G(`translate(${x} 0)`, E(0, 2, 44, 5, '#000000', 'opacity=".2"') + S('M-24 -2V-50M24 -2V-50', '#5c4a40', 5) + R(-27, -120, 54, 10, '#7a5a42', 3) + R(-28, -54, 56, 9, '#7a5a42', 3)
    + P('M-20 -52H20L22 -10H6L2 -40H-2L-6 -10H-22z', '#2f3f57') + R(-26, -12, 21, 12, '#241f1e', 4) + R(5, -12, 21, 12, '#241f1e', 4)
    + P('M-23 -52V-98Q-22 -110 -9 -112H9Q22 -110 23 -98V-52z', '#3f5674') + P('M-6 -112L0 -96L6 -112z', '#e9e2d0')
    + G('', R(-5, -119, 10, 10, '#c08a68') + E(0, -130, 13, 15, '#d39c78') + P('M-14 -134Q-15 -150 0 -151Q15 -150 14 -134Q0 -139 -14 -134z', '#2b3b52') + P('M-14 -134Q0 -139 14 -134Q20 -131 17 -129Q0 -134 -16 -130z', '#1f2b3d')
      + P('M-8 -122Q0 -127 8 -122Q5 -118 0 -120Q-5 -118 -8 -122z', '#d8d2c6') + C(-5, -130, 1.5, '#2a2020') + C(5, -130, 1.5, '#2a2020') + S('M-13 -128q-2 4 1 7M13 -128q2 4 -1 7', '#d8d2c6', 2), 'gh')
    + G('', P('M-38 -112L0 -108V-66L-38 -70z', '#efe7d3') + P('M38 -112L0 -108V-66L38 -70z', '#ddd3bb') + many(5, (i) => S(`M-32 ${-104 + i * 7}L-6 ${-101 + i * 7}M6 ${-101 + i * 7}L32 ${-104 + i * 7}`, '#8a8274', 1.6))
      + many(4, (i) => R(-41, -101 + i * 5.4, 9, 4.6, '#d39c78', 2) + R(32, -101 + i * 5.4, 9, 4.6, '#d39c78', 2)) + P('M-23 -96L-40 -82L-34 -76L-22 -84z', '#3f5674') + P('M23 -96L40 -82L34 -76L22 -84z', '#3f5674'), 'gp')
    + many(3, (i) => G(`translate(${46 + (i % 2) * 13} ${i === 2 ? -16 : 0})`, P('M-5 -16H5L4 0H-4z', '#f4ecdc') + R(-5.6, -17, 11.2, 3, '#c96f52', 1), `cup${i}`).replace('<g ', `<g ${i < cups ? '' : 'visibility="hidden" '}`)))
export const extArt = (x: number) => R(x - 25, -196, 50, 16, '#fbf5e4') + P(`M${x} -201q8 5 5 10q-1 3 -5 3t-5 -3q-1 -3 2 -5q0 2 2 2q3 -3 1 -7z`, '#c2352a') + G(`translate(${x} -168)`, R(-6, -6, 12, 9, '#6a6460', 2) + G('', P('M-17 20Q-17 4 0 4Q17 4 17 20V84Q17 90 10 90H-10Q-17 90 -17 84z', '#d2342a') + R(-13, 14, 5, 68, '#ef6a56', 2) + R(-17, 38, 34, 22, '#f6ead2') + S('M-9 45H9M-9 52H4', '#6a5a50', 2.4) + R(-7, -8, 14, 13, '#2e2a2a', 2) + S('M-10 -12H10', '#2e2a2a', 5) + S('M7 -4Q32 2 26 40Q24 60 27 76', '#2e2a2a', 5) + P('M22 74H32L34 92H20z', '#2e2a2a') + C(0, -1, 3.4, '#f6ead2'), 'ext'))
/** She will take it for a window, for about two seconds. */
export const posterArt = (x: number) => R(x - 62, -214, 124, 92, '#fdf8ea', 1) + R(x - 54, -206, 108, 66, '#8fd0e0') + R(x - 54, -172, 108, 20, '#2f8fa8') + S(`M${x - 48} -164h22M${x - 8} -160h30M${x + 26} -167h18`, '#d9f2f0', 2) + P(`M${x - 54} -152Q${x} -160 ${x + 54} -150V-140H${x - 54}z`, '#f1d39a') + C(x + 30, -192, 9, '#fff0b0') + P(`M${x - 30} -143L${x - 24} -178L${x - 21} -178L${x - 26} -143z`, '#8a5a34') + P(`M${x - 23} -180q-18 -8 -22 8q10 -8 22 -5q14 -8 22 6q0 -16 -22 -9z`, '#2f8a55') + C(x - 58, -210, 2, '#c2352a') + C(x + 58, -210, 2, '#c2352a')
export const XS = { old: 0, guard: 122, ext: 300, poster: 480, clock: 660, door: 850, neu: 1090 }
export const HALL_END = XS.neu
export function hall(L: Lang): string {
  const a = -760
  const b = 1900
  const w = b - a
  const wall = R(a, -300, w, 300, '#eedcc0') + R(a, -110, w, 110, '#c9705a') + R(a, -116, w, 7, '#8a3f35') + many(w / 220, (i) => S(`M${a + 60 + i * 220} -109V-14`, '#b05c49', 2)) + R(a, -14, w, 14, '#6d3a35')
    + R(a, 0, w, 420, '#c4b49c') + many(w / 90, (i) => S(`M${a + i * 90} 0l-60 420`, '#ab9b85', 2)) + S(`M${a} 40H${b}M${a} 118H${b}`, '#ab9b85', 2)
    + many(w / 380, (i) => R(a + 90 + i * 380, -300, 150, 9, '#fffbe8', 2))
  return wall + doorArt(XS.old, '185-D') + guardArt(XS.guard) + extArt(XS.ext) + posterArt(XS.poster)
    + words(XS.poster, -128, L === 'en' ? 'HOLIDAYS' : 'FÉRIAS', 10, '#2f7f94') + G(`translate(${XS.clock} -190)`, clockArt(30, true))
    + R(XS.door - 45, -4, 90, 5, '#ffe9a0') + doorArt(XS.door, '203', { glass: '#e9c878' }) + G('', R(XS.door - 24, -4, 12, 5, '#6d3a35') + R(XS.door + 6, -4, 12, 5, '#6d3a35'), 'feet')
    + P(`M${XS.neu - 45} 0H${XS.neu + 45}L${XS.neu + 96} 130H${XS.neu - 110}z`, '#ffe3a6', 'opacity=".75"') + R(XS.neu - 45, -215, 90, 215, '#ffeec2') + doorArt(XS.neu, '221-D', { glass: '#fff1c4', ajar: true })
}
/** Outside the closed door, for a night. */
export function outside(W: number, H: number, u: number, tall: boolean): string {
  const f = H * (tall ? 0.76 : 0.8)
  return G(`translate(${n(W * (tall ? 0.24 : 0.42))} ${n(f)}) scale(${u.toFixed(3)})`, R(-1200, -600, 2400, 600, '#c9b799') + R(-1200, -110, 2400, 110, '#9c5a4e') + R(-1200, -116, 2400, 7, '#6d3530') + R(-1200, -14, 2400, 14, '#54302e') + R(-1200, 0, 2400, 420, '#94866f') + S('M-1200 40H1200M-1200 118H1200', '#7f7260', 2) + G('', doorArt(0, '185-D'), 'dr') + guardArt(XS.guard))
    + `<defs><radialGradient id="cq-night" gradientUnits="userSpaceOnUse" cx="${n(W * (tall ? 0.55 : 0.5))}" cy="${n(f - 170 * u)}" r="${n(Math.max(W, H) * 0.7)}"><stop offset="0" stop-color="#ffedc0" stop-opacity=".25"/><stop offset=".5" stop-color="#241a33" stop-opacity=".34"/><stop offset="1" stop-color="#150f22" stop-opacity=".82"/></radialGradient></defs>` + R(0, 0, W, H, 'url(#cq-night)')
}

// ------------------------------------------------------------------ the street, in units: 0 is the far pavement
export type Hour = 'dawn' | 'day' | 'dusk' | 'night'
export const hourOf = (h: number): Hour => (h < 5 || h >= 20 ? 'night' : h < 7 ? 'dawn' : h < 17 ? 'day' : 'dusk')
export const openAt = (h: number) => h >= 6 && h < 20
const SKY: Record<Hour, [string, string]> = { dawn: ['#8f9ac6', '#f8cfa6'], day: ['#7fbfdd', '#e2f0e4'], dusk: ['#5d5f98', '#f4a76c'], night: ['#151c3a', '#3f4c74'] }
const LIGHT: Record<Hour, [string, number]> = { dawn: ['#8a86a8', 0.26], day: ['#ffffff', 0], dusk: ['#6a4f7c', 0.32], night: ['#1a2144', 0.7] }
/** The bus and the bicycle are drawn going left. Someone walking. The legs and the arms are turned by the page. */
export const walker = (coat: string, o: { hat?: string; bag?: string; hair?: string; umb?: string } = {}) =>
  G('', S('M0 -20L0 0', '#33343f', 5) + R(-3, -3, 8, 4, '#1f1c22', 1.5), 'l0') + G('', S('M0 -20L0 0', '#45465a', 5) + R(-3, -3, 8, 4, '#1f1c22', 1.5), 'l1') + P('M-7 -37Q0 -41 7 -37L8 -16H-8z', coat) + C(0, -45, 5.4, '#c98d69') + (o.hat ? P('M-6 -46Q-6 -53 0 -53T6 -46z', o.hat) : P('M-6 -45Q-7 -52 0 -52T5 -47Q0 -49 -3 -46z', o.hair ?? '#3a2a22')) + G('', S('M0 -35L2 -21', coat, 4) + (o.bag ? P('M-3 -22L7 -22L6 -9H-2z', o.bag) + E(5, -24, 2, 6, '#e0b070', 'transform="rotate(24 5 -24)"') : ''), 'arm')
    + (o.umb ? S('M3 -26V-58', '#2c2a33', 1.4) + P('M-15 -57Q3 -78 21 -57Q15 -60 9 -57Q3 -60 -3 -57Q-9 -60 -15 -57z', o.umb) : '')
export const biker = G('scale(-1 1)', C(-15, -9, 9, 'none', 'stroke="#2c2a33" stroke-width="2"') + C(15, -9, 9, 'none', 'stroke="#2c2a33" stroke-width="2"') + S('M-15 -9L-4 -24H9L0 -9H-15M9 -24L15 -9M-4 -24L0 -9M8 -30L9 -24M7 -31H13M-8 -27H0', '#c2492f', 2.2) + S('M-3 -27L4 -17L1 -9', '#3a4560', 4.6) + P('M-7 -28L1 -47L9 -44L2 -27z', '#e0a13a') + S('M5 -42L12 -32', '#e0a13a', 4) + C(7, -52, 5.4, '#8d5a3b') + P('M1 -53Q2 -60 8 -59T13 -53z', '#f4ecdc'))
export const busArt = (lit: boolean, L: Lang) => R(-82, -56, 164, 47, '#d9592f', 5) + R(-82, -22, 164, 6, '#f6e3b8') + many(6, (i) => R(-48 + i * 21, -49, 18, 19, lit ? '#ffedb0' : '#bfe0e4', 2)) + R(-79, -49, 26, 26, lit ? '#fff3c4' : '#cfeaea', 3)
  + (lit ? P('M20 -30v-5q0 -4 4 -5a4 4 0 1 1 5 0q4 1 4 5v5z', '#4b3a34') : [0, 2, 3, 5].map((i) => P(`M${-45 + i * 21} -30v-5q0 -4 4 -5a4 4 0 1 1 5 0q4 1 4 5v5z`, i % 2 ? '#5b4a62' : '#4b3a34')).join('')) + words(52, -11.5, L === 'en' ? 'CENTRE' : 'CENTRO', 6.5, '#fbeed0') + C(-50, -8, 9, '#26232a') + C(48, -8, 9, '#26232a') + C(-50, -8, 3.6, '#b9b4ac') + C(48, -8, 3.6, '#b9b4ac')
const pane = (x: number, y: number, j = '', c = '#5d7d8c') => R(x - 11, y - 15, 22, 30, '#efe3cc', 1) + (j ? `<rect data-j="${j}" x="${x - 8.5}" y="${y - 12.5}" width="17" height="25" fill="${c}"/>` : R(x - 8.5, y - 12.5, 17, 25, c)) + S(`M${x} ${y - 12.5}v25M${x - 8.5} ${y - 2}h17`, '#efe3cc', 1.6) + R(x - 13, y + 15, 26, 3, '#d8c6a4')
const bakeryFace = (open: boolean, L: Lang) =>
  R(-120, -64, 160, 64, '#f0c891') + R(-112, -44, 76, 38, '#7b4a34') + R(-109, -41, 70, 32, open ? '#ffdf95' : '#54616a') + (open ? many(3, (i) => E(-96 + i * 22, -14, 8.5, 4.6, '#c98540') + S(`M${-100 + i * 22} -16l3 -2M${-95 + i * 22} -16l3 -2`, '#8f5a26', 1.2)) + R(-109, -10, 70, 2, '#9a6238') + C(-90, -30, 4.4, '#c98540') + C(-78, -30, 4.4, '#b87434') + C(-66, -30, 4.4, '#c98540') + R(-100, -25, 44, 1.6, '#9a6238') : many(5, (i) => R(-109, -39 + i * 6.4, 70, 1.4, '#6d7b84')))
  + R(-24, -46, 30, 46, '#7b4a34') + R(-21, -43, 24, 43, open ? '#ffe7ac' : '#3f4a55') + G('', R(-21, -43, 24, 43, '#b5492f') + R(-17, -38, 16, 20, open ? '#ffe9b4' : '#54616a') + C(0, -20, 1.5, '#f0d28a'), 'bdoor')
  + P('M-118 -50L-124 -38H46L40 -50z', '#f8f0dc') + many(6, (i) => P(`M${-118 + i * 28} -50h13l1 12h-15z`, '#c9483a')) + R(-104, -66, 128, 15, '#7b2f2a', 1) + words(-40, -54.6, L === 'en' ? 'BAKERY' : 'PADARIA', 12, open ? '#ffe9a6' : '#d9bfa0', 'letter-spacing="3"')
export const dogArt = G('', S('M-14 -5Q-23 -7 -24 -14', '#6d4a30', 3.4), 'tail') + P('M-16 0Q-18 -13 -4 -13Q12 -14 15 -4L16 0z', '#8a5f3d') + S('M8 -2H22', '#8a5f3d', 4) + G('', E(16, -12, 7, 6, '#9a6d48') + E(22, -10, 4.4, 3.2, '#b58a62') + C(26, -11, 1.5, '#241a18') + C(18, -14, 1, '#241a18') + P('M11 -17Q7 -13 10 -6L14 -11z', '#5a3a24'), 'dh')
const sunMoon = (h: number, m: number, top: number) => {
  // from left to right over the low roofs, once a day and once a night
  const day = h >= 6 && h < 18
  const k = day ? (h + m / 60 - 6) / 12 : ((h + m / 60 + 6) % 24) / 12
  const x = -40 + k * 190
  const y = Math.max(top + 32, -160 - Math.sin(k * Math.PI) * 62)
  return day ? C(x, y, 15, '#fff3c2') + C(x, y, 24, '#fff3c2', 'opacity=".3"') : C(x, y, 12, '#f2edd8') + C(x + 4, y - 3, 2.4, '#d9d2bc') + C(x - 4, y + 3, 3.2, '#d9d2bc')
}
/** Everything outside. `w` and `h` are the window, in units; y runs from -(h-74) to 74. */
export function street(w: number, h: number, hour: number, min: number, L: Lang): string {
  const o = hourOf(hour)
  const open = openAt(hour)
  const night = o === 'night'
  const [lc, lk] = LIGHT[o]
  const top = -(h - 74)
  const x0 = -w / 2 - 40
  const face = bakeryFace(open, L)
  const solid = R(x0 - 400, -205, 400 - 122 - x0, 205, '#c9907a') + R(x0 - 400, -209, 400 - 122 - x0, 7, '#8f5a4c') + [-150, -200, -250, -300, -350].map((x) => [-172, -124, -76].map((y) => pane(x, y)).join('')).join('')
    + R(-122, -152, 164, 90, '#e6b27e') + R(-126, -157, 172, 8, '#9a5a42') + [-98, -58, -18, 20].map((x, i) => pane(x, -126, `w${i}`) + pane(x, -88, `v${i}`)).join('')
    + R(42, -104, 176, 104, '#93a78e') + R(38, -109, 184, 7, '#5f7466') + [66, 106, 146, 186].map((x) => pane(x, -78)).join('') + R(56, -46, 60, 38, '#d9d0b4') + many(8, (i) => R(56, -45 + i * 4.7, 60, 1.4, '#b3a98c')) + R(134, -42, 26, 42, '#5b4a42') + R(172, -44, 34, 26, '#6f8a94')
    + R(218, -170, 400, 170, '#b98f9a') + R(214, -175, 400, 7, '#7d5a66') + [246, 296, 346, 396].map((x) => [-142, -96, -50].map((y) => pane(x, y)).join('')).join('')
    + R(x0, 0, w + 80, 15, '#cfc4b0') + R(x0, 14, w + 80, 4, '#8f8778')
  const road = R(x0, 18, w + 80, 46, '#6d6a70') + many((w + 80) / 46, (i) => R(x0 + i * 46, 40, 24, 2.6, '#e6dcb4'))
  const near = R(x0, 64, w + 80, 30, '#bdb29f') + R(x0, 63, w + 80, 3.5, '#8f8778')
  const post = S('M158 4V-150Q158 -164 142 -164', '#3a3f45', 5) + R(128, -168, 18, 7, '#3a3f45', 2)
  return `<defs><linearGradient id="cq-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[o][0]}"/><stop offset="1" stop-color="${SKY[o][1]}"/></linearGradient><clipPath id="cq-road"><rect x="${x0}" y="18" width="${w + 80}" height="46"/></clipPath></defs>`
    + `<rect x="${x0}" y="${n(top)}" width="${w + 80}" height="${n(h - 60)}" fill="url(#cq-sky)"/>` + (night ? many(26, (i) => C(x0 + (Math.abs(Math.sin(i * 12.99 + 3) * 4375.85) % 1) * (w + 80), top + (Math.abs(Math.sin(i * 78.23 + 1) * 2342.16) % 1) * 120, i % 5 ? 0.9 : 1.5, '#f2edd8')) : '') + sunMoon(hour, min, top)
    + G('', tint(P('M-22 0q-16 0 -16 -11q0 -10 13 -10q4 -14 20 -12q14 -12 26 2q18 -3 18 14q14 2 11 11q-3 7 -14 6z', '#fffaf0'), lc, lk * 0.8), 'cl0') + G('', tint(P('M-30 -26H18Q26 -26 23 -17Q14 2 6 24Q2 32 -7 29Q-14 26 -10 18Q-2 0 2 -9H-28Q-38 -10 -38 -18T-30 -26z', '#fffaf0'), lc, lk * 0.8), 'cl7')
    + tint(solid, lc, lk) + (open ? tint(face, lc, o === 'day' ? 0 : lk * 0.25) : tint(face, lc, lk))
    + G('', '', 'lamps') + tint(road, lc, lk) + `<g data-j="wet" clip-path="url(#cq-road)" style="opacity:0"><rect x="${x0}" y="18" width="${w + 80}" height="46" fill="#3d4a5c" opacity=".55"/><g transform="translate(0 18) scale(1 -.62)" opacity=".62">${(open ? face : tint(face, lc, lk)).replace(/ data-j="\w+"/g, '')}</g></g>` + tint(E(96, 34, 26, 4.5, '#8fb0bd'), lc, lk * 0.5)
    + tint(S('M-122 -190Q20 -166 158 -158M158 -158Q300 -176 420 -168', '#3a3f45', 1.5), lc, lk * 0.6)
    + (night || o === 'dusk' ? P('M130 -161H146L186 12H88z', '#ffe7a0', 'opacity=".2"') + E(137, 8, 52, 7, '#ffe7a0', 'opacity=".3"') : '') + tint(post, lc, lk * 0.7) + (night || o === 'dusk' ? R(129, -163, 16, 4, '#fff6cf', 2) : '')
    + G('', '', 'far') + G('translate(16 5)', tint(dogArt, lc, lk * 0.72), 'dog') + G('', '', 'road') + tint(near, lc, lk) + G('', '', 'near')
    + G('', tint(P('M-7 0Q-9 -8 0 -10Q7 -12 10 -8L14 -7L10 -5Q9 1 2 2z', '#4a5468') + P('M-6 -2L-15 2L-6 3z', '#39424f') + C(8, -8, 1, '#ffffff'), lc, lk * 0.5) + G('', P('M-2 -5Q-8 -18 -16 -16Q-10 -6 2 -1z', '#5f6b80'), 'wing'), 'bird')
}
export const tintFor = (hour: number, s: string, k = 0.8) => tint(s, LIGHT[hourOf(hour)][0], LIGHT[hourOf(hour)][1] * k)

export interface Pane { x: number; y: number; w: number; h: number }
/** Room 221-D around the opening: apricot walls, a rail with no curtain, the same formica as before. */
export function sill(W: number, H: number, k: number, tall: boolean, p: Pane, hour: number): string {
  const o = hourOf(hour)
  const wall = o === 'day' ? '#f2d3a8' : o === 'night' ? '#dcb98f' : '#f0c398'
  const t = p.y + p.h + (tall ? 40 : 46) * k
  const hole = `M0 0H${W}V${H}H0zM${n(p.x)} ${n(p.y)}V${n(p.y + p.h)}H${n(p.x + p.w)}V${n(p.y)}z`
  const f = 11 * k
  let s = P(hole, wall, 'fill-rule="evenodd"')
  if (o !== 'night') s += P(`M${n(p.x - 30 * k)} ${n(t)}L${n(p.x - 90 * k)} ${n(p.y + p.h * 0.6)}V${n(p.y + p.h * 0.1)}L${n(p.x - f)} ${n(p.y)}V${n(t)}z`, '#fff0c4', 'opacity=".35"')
  s += S(`M${n(p.x - f)} ${n(p.y - f)}H${n(p.x + p.w + f)}V${n(p.y + p.h + f * 0.5)}H${n(p.x - f)}z`, '#fdf6e6', f * 2, 'stroke-linejoin="miter"') + S(`M${n(p.x)} ${n(p.y)}H${n(p.x + p.w)}V${n(p.y + p.h)}H${n(p.x)}z`, '#cdb892', 2.5)
  if (!tall) s += R(p.x + p.w * 0.7 - 5 * k, p.y, 10 * k, p.h, '#fdf6e6') + R(p.x + p.w * 0.7 + 5 * k, p.y, 2, p.h, '#cdb892')
  s += R(p.x - f * 3, p.y + p.h + f * 0.4, p.w + f * 6, f * 1.3, '#fffaf0', 2) + R(p.x - f * 3, p.y + p.h + f * 1.7, p.w + f * 6, 3, '#b99c74')
  // a rail and its rings: no curtain, on purpose
  const ry = p.y - f * 2.7
  s += S(`M${n(p.x - f * 3)} ${n(ry)}H${n(p.x + p.w + f * 3)}`, '#8a5a3c', 5 * k) + many(5, (i) => C(p.x + p.w + f * 1.6 - i * 11 * k, ry + 4 * k, 5 * k, 'none', `stroke="#c79a4a" stroke-width="${n(2 * k)}"`)) + C(p.x - f * 3, ry, 6 * k, '#8a5a3c') + C(p.x + p.w + f * 3, ry, 6 * k, '#8a5a3c')
  s += R(0, t, W, H - t, '#bfd2be') + G('', fleck(0, W, t + 14, H, k)) + R(0, t - 2, W, 6 * k, '#eef0e6') + R(0, t + 4 * k, W, 2, '#94aa99')
  if (o !== 'night') s += P(`M${n(p.x + p.w * 0.12)} ${n(t + 6 * k)}H${n(p.x + p.w * 0.94)}L${n(p.x + p.w * 0.86)} ${H}H${n(p.x - p.w * 0.06)}z`, o === 'dusk' ? '#ffc98c' : '#fff6cc', 'opacity=".5"')
  return s
}
