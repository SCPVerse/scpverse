// P10. The drawing kit of "The Site": inks, people and furniture, all in code. Every room is a function
// draw(w, h, L) that fills any size, so the cutaway (index.ts) and a walk along the corridor (P11) can use
// the same rooms. Things that move carry a class (a-…, hv, ht, sn): rooms.css decides when they do.
import type { Lang } from '../../i18n'
import { yuleNow } from '../../data/yule'

export type Draw = (w: number, h: number, L: Lang) => string
export type Shape = 'box' | 'dome' | 'vault' | 'cave' | 'round' | 'tank' | 'roof'
export const K = '#1d1512'
const n = (v: number) => Math.round(v * 10) / 10
export const n1 = n

export const R = (x: number, y: number, w: number, h: number, f: string, r = 0, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${f}"${r ? ` rx="${r}"` : ''}${more ? ` ${more}` : ''}/>`
export const C = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${more ? ` ${more}` : ''}/>`
export const E = (x: number, y: number, rx: number, ry: number, f: string, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"${more ? ` ${more}` : ''}/>`
export const P = (d: string, f = 'none', s = '', w = 0, more = '') => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${more ? ` ${more}` : ''}/>`
/** A line, or a run of them. */
export const S = (d: string, s: string, w = 2, more = '') => P(d, 'none', s, w, more)
export const T = (x: number, y: number, t: string, s = 12, f = K, a = 'middle', fam = 'Archivo') => `<text x="${n(x)}" y="${n(y)}" font-family="${fam}" font-weight="800" font-size="${s}" fill="${f}" text-anchor="${a}">${t}</text>`
export const many = (k: number, f: (i: number) => string) => Array.from({ length: Math.max(0, Math.floor(k)) }, (_, i) => f(i)).join('')
/** A group moved to x, y. With classes, the inside turns and moves around that point. */
export const at = (x: number, y: number, body: string, cls = '', style = '') => `<g transform="translate(${n(x)} ${n(y)})">${cls ? `<g class="${cls}"${style ? ` style="${style}"` : ''}>${body}</g>` : body}</g>`
export const g = (cls: string, body: string, style = '') => `<g class="${cls}"${style ? ` style="${style}"` : ''}>${body}</g>`

const mix = (hex: string, to: number, a: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('')}`
export const dk = (c: string, a = 0.2) => mix(c, 14, a)
export const lt = (c: string, a = 0.2) => mix(c, 255, a)

/** How tall a person is in the room being drawn; box() sets it. */
let tall = 70
export const height = () => tall
/** The empty room: back wall, ceiling, side walls and floor seen from the front. The floor line people stand on is h - 9. */
export function box(w: number, h: number, wall: string, floor: string, o: { dado?: string; tall?: number; side?: number } = {}): string {
  tall = o.tall ?? Math.max(50, Math.min(80, h * 0.5))
  const s = o.side ?? 11
  const t = 7
  const f = h - 21
  return R(0, 0, w, h, wall)
    + (o.dado ? R(s, f - (f - t) * 0.36, w - s * 2, (f - t) * 0.36, o.dado) + R(s, f - (f - t) * 0.36, w - s * 2, 2.5, dk(o.dado, 0.25)) : '')
    + P(`M0 0L${s} ${t}V${f}L0 ${h}z`, dk(wall, 0.3)) + P(`M${w} 0L${w - s} ${t}V${f}L${w} ${h}z`, dk(wall, 0.18))
    + P(`M0 0L${s} ${t}H${w - s}L${w} 0z`, dk(wall, 0.42)) + P(`M0 ${h}L${s} ${f}H${w - s}L${w} ${h}z`, floor)
    + R(s, f - 3, w - s * 2, 3, dk(floor, 0.32))
}
/** Light around a small source, in three flat rings. */
export const glow = (x: number, y: number, r: number, c: string, cls = '') => g(`lit ${cls}`, [1, 0.72, 0.46].map((k) => C(x, y, r * k, c, 'opacity=".1"')).join(''))
export const shade = (x: number, y: number, r: number) => E(x, y, r, Math.max(2, r * 0.16), '#0d0806', 'opacity=".28"')
/** A hanging lamp and its light. The light is brighter once the visitor has been in the room. */
export const lamp = (x: number, h: number, o: { len?: number; c?: string; light?: string; r?: number } = {}) => {
  const l = o.len ?? 16
  const r = o.r ?? 13
  return S(`M${n(x)} 0V${l}`, K, 2) + g('lit', P(`M${n(x - r + 1)} ${l + 9}L${n(x - r * 3.6)} ${h - 8}H${n(x + r * 3.6)}L${n(x + r - 1)} ${l + 9}z`, o.light ?? '#fff0b8', '', 0, 'opacity=".2"') + E(x, h - 9, r * 3.5, 6, o.light ?? '#fff0b8', 'opacity=".34"'))
    + P(`M${n(x - r)} ${l + 9}Q${n(x - r + 2)} ${l} ${n(x)} ${l - 1}Q${n(x + r - 2)} ${l} ${n(x + r)} ${l + 9}z`, o.c ?? '#c2412d') + E(x, l + 9, r - 2, 2.6, '#fff6cf')
}
/** A strip light on the ceiling. */
export const strip = (x: number, w: number, h: number, light = '#f2fbff') => R(x, 5, w, 4.5, '#fbfff6', 2) + g('lit', P(`M${n(x)} 9L${n(x - 18)} ${h - 8}H${n(x + w + 18)}L${n(x + w)} 9z`, light, '', 0, 'opacity=".13"'))
export const table = (x: number, y: number, w: number, c: string, h: number) => R(x, y, w, 5.5, c, 1) + R(x, y + 5.5, w, 2.5, dk(c, 0.35)) + R(x + 5, y + 8, 4.5, h - 10 - y - 7, dk(c, 0.28)) + R(x + w - 9.5, y + 8, 4.5, h - 10 - y - 7, dk(c, 0.28))
export const plant = (x: number, y: number, c = '#2f6b4d', pot = '#c2603a') => many(5, (i) => S(`M${n(x)} ${y - 12}Q${n(x + (i - 2) * 6)} ${y - 26 - (i % 2) * 6} ${n(x + (i - 2) * 11)} ${y - 28 + Math.abs(i - 2) * 6}`, i % 2 ? lt(c, 0.12) : c, 5)) + P(`M${x - 9} ${y - 13}H${x + 9}L${x + 6} ${y}H${x - 6}z`, pot)
export const crate = (x: number, y: number, w: number, h: number, c = '#a9713c') => R(x, y - h, w, h, c) + S(`M${x + 3} ${y - h + 4}H${x + w - 3}M${x + 3} ${y - 4}H${x + w - 3}M${x + 5} ${y - 5}L${x + w - 5} ${y - h + 5}`, dk(c, 0.3), 2.2)
export const vent = (x: number, y: number, w = 26, c = '#00000033') => R(x, y, w, 13, c, 2) + many(3, (i) => R(x + 3, y + 3 + i * 3.2, w - 6, 1.4, '#ffffff33'))
export const paper = (x: number, y: number, w: number, h: number, turn = 0, f = '#fdf6e4') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">${R(0, 0, w, h, f)}${many(Math.max(1, (h - 5) / 4), (i) => R(2.5, 3.5 + i * 4, (w - 5) * (i % 3 === 2 ? 0.6 : 1), 1.3, '#00000038'))}</g>`
export const books = (x: number, y: number, w: number, h: number, seed = 0, pal = ['#c43c2c', '#f3e6cb', '#1f6d68', '#5a2b1e', '#e0a13a', '#d4627a']) => {
  let s = ''
  let p = x
  for (let i = 0; p < x + w - 5; i++) {
    const bw = 4.5 + ((i * 5 + seed) % 4)
    const bh = h * (0.72 + (((i * 7 + seed * 3) % 5) / 5) * 0.28)
    if ((i + seed) % 11 !== 9) s += R(p, y - bh, bw, bh, pal[(i * i + i + seed) % pal.length]) + R(p, y - bh + 4, bw, 1.6, '#ffffff44')
    p += bw + 0.8
  }
  return s
}
export const mug = (x: number, y: number, c = '#f6efe0') => R(x, y - 8, 7, 8, c, 1) + S(`M${x + 7} ${y - 6.5}q4 2.4 0 5`, c, 1.6)
export const steam = (x: number, y: number, c = '#ffffff', w = 2) => many(2, (i) => at(x + i * 5, y, S('M0 0q-3-4 0-8t0-8', c, w, 'opacity=".6"'), 'a-rise', `--y:-8px;--t:${2.6 + i * 0.7}s;--l:-${i * 1.1}s`))
/** An analogue clock at the visitor's own hour. */
export function clock(x: number, y: number, r: number, face = '#fdf6e4', now = yuleNow()): string {
  const m = now.getMinutes() * 6
  const hr = (now.getHours() % 12) * 30 + m / 12
  const hand = (a: number, l: number, w: number) => S(`M${n(x)} ${n(y)}L${n(x + Math.sin((a * Math.PI) / 180) * l)} ${n(y - Math.cos((a * Math.PI) / 180) * l)}`, K, w)
  return C(x, y, r + 2.5, K) + C(x, y, r, face) + many(4, (i) => C(x + Math.sin((i * Math.PI) / 2) * r * 0.78, y - Math.cos((i * Math.PI) / 2) * r * 0.78, 1.1, K)) + hand(hr, r * 0.5, 2.2) + hand(m, r * 0.76, 1.5)
}

export const SKIN = ['#8d5a3b', '#e2b08a', '#6b4027', '#c98a62', '#f0c7a4']
export const HAIR = ['#1d1512', '#7b3b1c', '#d9b45a', '#a8a197', '#3b2a22']
export interface Man {
  /** Which way: 1 right, -1 left. */
  f?: 1 | -1
  h?: number
  coat?: string
  /** 0–4 of SKIN and HAIR. */
  s?: number
  hr?: number
  hair?: 'short' | 'bob' | 'bun' | 'bald' | 'curly'
  hat?: 'cap' | 'hard' | 'hood' | 'none'
  legs?: string
  /** Arms in degrees: 0 hangs, 90 points ahead, 170 is up. */
  a?: number
  b?: number
  /** Class for the front arm, the whole body or the head. */
  ac?: string
  as?: string
  cls?: string
  st?: string
  hc?: string
  sit?: boolean
  back?: boolean
  /** Drawn in the front hand, at 0,0. */
  hold?: string
  /** Lab coat over a shirt of this colour. */
  open?: string
  noshade?: boolean
}
/** A person whose feet are at x, y. No faces: the posture speaks. */
export function man(x: number, y: number, o: Man = {}): string {
  const u = (o.h ?? tall) / 100
  const coat = o.coat ?? '#2f7f77'
  const skin = SKIN[o.s ?? 0]
  const hair = HAIR[o.hr ?? 0]
  const legs = o.legs ?? '#2a2430'
  const dy = o.sit ? 14 : 0
  const arm = (a: number, back: boolean, cls = '', hold = '', st = '') => `<g transform="translate(${back ? -9 : 9} ${-68 + dy})"><g class="${cls}"${st ? ` style="${st}"` : ''}><g transform="rotate(${-a})">${S('M0 0L2 14L1 27', back ? dk(coat, 0.22) : dk(coat, 0.08), 9.5)}${C(1, 31, 4.8, back ? dk(skin, 0.15) : skin)}${hold ? `<g transform="translate(1 32) rotate(${a})">${hold}</g>` : ''}</g></g></g>`
  const leg = o.sit
    ? R(-15, -20, 25, 4, '#4a3224', 1) + S('M-12 -17V-1M7 -17V-1', '#4a3224', 3) + (o.back ? '' : S('M-15 -19V-48', '#4a3224', 3.5)) + S('M-5 -26H15V-5', legs, 11) + R(10, -5, 15, 5, K, 2)
    : S('M-6 -36L-7 -4', dk(legs, 0.18), 10.5) + S('M6 -36L7 -4', legs, 10.5) + R(-13, -5, 13, 5, K, 2) + R(2, -5, 13, 5, K, 2)
  const top = o.hat === 'cap' ? P('M-11.5 -86Q-12 -99 0 -99Q12 -99 11.5 -86z', dk(coat, 0.35)) + R(4, -88.5, 15, 3.6, dk(coat, 0.5), 1.5)
    : o.hat === 'hard' ? P('M-13 -86Q-13 -101 0 -101Q13 -101 13 -86z', '#ffcf5a') + R(-15, -88, 32, 3.8, '#e0ac33', 1.8)
    : o.hat === 'hood' ? P('M-14 -72Q-17 -100 0 -101Q17 -100 14 -72L10 -78Q12 -93 1 -94Q-9 -92 -8 -76z', coat)
    : o.hair === 'bald' ? P('M-11 -84Q-12 -90 -10 -92L-7 -84z', hair)
    : o.hair === 'bob' ? P('M-12.5 -73Q-15 -99 0 -99.500Q15 -99 11 -86Q4 -93 -4 -91Q-5 -80 -6 -72z', hair)
    : o.hair === 'bun' ? C(-9, -97, 5.5, hair) + P('M-12 -82Q-14 -98 0 -98.500Q13 -98 11.500 -87Q2 -94 -6 -89L-8 -80z', hair)
    : o.hair === 'curly' ? many(6, (i) => C(-11 + i * 4.4, -91 - Math.sin((i / 5) * 3.14) * 7, 6, hair)) + C(-11, -84, 5, hair)
    : P('M-11.500 -80Q-14 -98 0 -98.500Q13 -98 11.500 -87Q4 -92 -5 -90L-8 -81z', hair)
  const head = `<g class="${o.hc ?? ''}">${R(-4, -78, 8, 9, dk(skin, 0.14))}${C(0, -86, 11, skin)}${o.back ? P('M-11.500 -78Q-14 -98 0 -98.500Q14 -98 11.500 -78Q0 -72 -11.500 -78z', hair) : C(-2.500, -85, 2.300, dk(skin, 0.16))}${o.back && o.hat !== 'cap' ? '' : top}</g>`
  const body = P('M-15 -31Q-17 -70 -8 -74H8Q17 -70 15 -31Q0 -27 -15 -31z', coat) + P('M-15 -31Q-17 -70 -8 -74H-3Q-8 -50 -5 -29z', '#000000', '', 0, 'opacity=".16"') + (o.open ? P('M-1 -74H8L6 -30H1z', o.open) + S('M1.500 -74L3 -32', dk(coat, 0.25), 1.4) : '')
  return `${o.noshade ? '' : shade(x, y, 17 * u)}<g transform="translate(${n(x)} ${n(y)}) scale(${n(u * 100) / 100 * (o.f ?? 1)} ${n(u * 100) / 100})"><g class="${o.cls ?? ''}"${o.st ? ` style="${o.st}"` : ''}>${arm(o.b ?? 6, true)}${leg}<g transform="translate(0 ${dy})">${body}${head}</g>${arm(o.a ?? 8, false, o.ac, o.hold, o.as)}</g></g>`
}
/** Someone crossing the corridor; the legs walk (rooms.css). Drawn in 60 by 96, feet at 92. */
export function walker(o: Man & { carry?: string } = {}): string {
  const coat = o.coat ?? '#2f7f77'
  const legs = o.legs ?? '#2a2430'
  const skin = SKIN[o.s ?? 0]
  const l = (cls: string, c: string) => `<g transform="translate(0 -37)"><g class="${cls}">${S('M0 0L0 31', c, 10.5)}${R(-5, 30, 14, 5.5, K, 2)}</g></g>`
  const a = (cls: string, c: string) => `<g transform="translate(0 -67)"><g class="${cls}">${S('M0 0L2 14L1 26', c, 9.5)}${C(1, 30, 4.8, skin)}</g></g>`
  const still = man(0, 0, { ...o, h: 100, noshade: true, legs: 'transparent' })
  // the figure from man() without its legs and arms, over legs that walk
  const inner = still.replace(/<g transform="translate\(-?9 -?\d+\)">.*?<\/g><\/g><\/g>/g, '').replace(/<path d="M-?6 -36[^>]*>|<rect x="(-13|2)" y="-5"[^>]*>/g, '')
  return `<svg viewBox="-32 -106 64 112" aria-hidden="true">${E(0, 1, 17, 3.500, '#0d0806', 'opacity=".3"')}<g class="wb">${a(o.carry ? 'wc' : 'w2', dk(coat, 0.22))}${l('w1', dk(legs, 0.18))}${l('w2', legs)}${inner}${o.carry ? `<g transform="translate(14 -50)">${o.carry}</g>` : ''}${a(o.carry ? 'wc' : 'w1', dk(coat, 0.08))}</g></svg>`
}
