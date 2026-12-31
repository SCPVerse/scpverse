// The shelf of /tale/antimemetics: nineteen folders under a lamp. The sixteen stories are lever-arch files covered in cloth. Nobody
// wrote on the spines, and the cloth has no colour anybody can name, until the visitor opens that part: then it has its colour and its
// title, and keeps them. The three files among them are thin card folders, and their numbers were never lost. The drawing is ours.
import { C, E, P, R, S, n1 } from '../rooms/art'
import type { Stop } from '../../data/tale-antimemetics'

/** Cloth, and the ink on its label side, taken from the title of each story. */
const CLOTH: Record<string, string> = {
  'we-need-to-talk-about-fifty-five': '#e2a72e', 'introductory-antimemetics': '#3f8f86', 'unforgettable-that-s-what-you-are': '#d8657c', 'case-colourless-green': '#5c8a3c', 'your-last-first-day': '#d9713a',
  'where-have-you-been-all-my-life': '#8a4a78', 'fresh-hell': '#c9472c', ojai: '#e08a3a', immemorial: '#2f6f9e', 'case-hate-red': '#a81f24', 'ara-orun': '#5a4a94', unthreaded: '#b98a4a',
  'the-wild-light': '#e9c04a', 'blood-brain': '#7c2230', tombstone: '#7d8580', 'champions-of-nothing': '#c08a1c',
}
/** Sun-bleached cloth with nothing on it: four that are hard to tell apart. */
const BLANK = ['#efe0be', '#e6d5b0', '#f2e6c8', '#eadab8']
const dark = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 > 150 }
const word = (x: number, y: number, s: number, t: string, f: string) => `<text transform="translate(${n1(x)} ${n1(y)}) rotate(-90)" font-family="Sofia Sans" font-weight="800" font-size="${s}" fill="${f}" text-anchor="start" dominant-baseline="central">${t.replace(/&/g, '&amp;')}</text>`
/** A title on one line or two, whichever lets the letters be bigger. */
const cut = (t: string): string[] => {
  if (t.length < 17) return [t]
  const at = [...t.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]
  return at ? [t.slice(0, at), t.slice(at + 1)] : [t]
}

/** `dye`: opened since the shelf was last seen, so the colour climbs up the cloth in front of the visitor. */
export interface Shown { stop: Stop; open: boolean; now: boolean; dye: boolean }
/** What tells one blank file from another: wear, a label that came off, a band, a taller label. Never a word. */
const blankSide = (x: number, w: number, y: number, i: number) => {
  const at = y + 26 + ((i * 5) % 3) * 6, h = [118, 96, 140, 118][(i * 3) % 4], k = i % 6
  const label = k === 2 ? `${R(x + 9, at, w - 18, h, '#fff8e2', 1, 'opacity=".5"')}${P(`M${x + 9} ${at + h - 13}v13h11zM${x + w - 9} ${at}h-9l9 10z`, '#fbf7ea')}` : `${R(x + 9, at, w - 18, h, '#fbf7ea', 1)}${R(x + 9, at, w - 18, 4, '#8a6a34', 0, 'opacity=".3"')}${S(`M${x + 9} ${at + h}h${w - 18}`, '#8a6a34', 1, 'opacity=".45"')}`
  const wear = k === 1 ? R(x, F - 92, w, 9, '#8f3a2c') + R(x, F - 92, w, 2, '#d98a72', 0, 'opacity=".7"') : k === 3 ? P(`M${x} ${F - 7}v-20l14 20zM${x + w} ${F - 7}v-20l-14 20z`, '#a89a78') + S(`M${x + 1} ${F - 26}l13 18M${x + w - 1} ${F - 26}l-13 18`, '#fff', 1, 'opacity=".5"') : k === 4 ? P(`M${x + 2} ${y + 3}h${w - 4}l-5 7-6-4-9 6-8-6-7 4z`, '#fffaf0', '', 0, 'opacity=".75"') : k === 5 ? `<ellipse cx="${x + w * 0.62}" cy="${F - 104}" rx="13" ry="12" fill="none" stroke="#9a6a34" stroke-width="2.4" opacity=".4"/>` : ''
  return label + wear
}
/** Height of the floor of the shelf in every drawing, and what is under it. */
const F = 420

function binder(x: number, w: number, h: number, i: number, { stop, open, now, dye }: Shown): string {
  const c = open ? CLOTH[stop.id] : BLANK[i % 4], y = F - h, ink = open && !dark(c) ? '#fff6e2' : '#2a2119'
  const lines = cut(stop.title), long = Math.max(...lines.map((l) => l.length)), size = Math.min(lines.length > 1 ? 21 : 28, (h - 122) / (long * 0.52)), gap = size * 1.04
  const title = open ? lines.map((l, k) => word(x + w / 2 + (k - (lines.length - 1) / 2) * gap, F - 92, n1(size), l, ink)).join('') : ''
  return `<a href="${stop.href}" tabindex="-1" class="tac-b${now ? ' is-now' : ''}${open ? ' is-open' : ''}"><g>
    ${P(`M${x + w} ${y + 10}l26 22V${F + 2}h-26z`, 'var(--sh)', '', 0, 'opacity=".5"')}${E(x + w / 2 + 6, F + 2, w / 2 + 9, 5, 'var(--sd)', 'opacity=".55"')}
    ${dye ? R(x, y, w, h, BLANK[i % 4], 3) : ''}<g${dye ? ' class="tac-dy"' : ''}>${R(x, y, w, h, c, 3)}${dye ? title : ''}</g>${sides(x, y, w, h)}
    ${open ? (dye ? '' : title) : blankSide(x, w, y, i)}
    ${C(x + w / 2, F - 48, 13, '#a49c8a')}${P(`M${x + w / 2 - 10.6} ${F - 45}a11 11 0 0 1 14-13`, 'none', '#fffdf2', 3.4)}${C(x + w / 2, F - 48, 8.4, '#1a140f')}${P(`M${x + w / 2 - 8} ${F - 50}a8.4 8.4 0 0 1 16 0`, 'none', '#000', 1.6, 'opacity=".6"')}
    ${R(x, F - 7, w, 7, '#6d604a', 1, 'opacity=".5"')}</g></a>`
}
/** A manila folder with its papers in it, and the number on a strip glued to the back. */
function card(x: number, h: number, { stop, open, now }: Shown): string {
  const y = F - h, c = open ? '#e0a44e' : '#cfa96c', w = 36
  return `<a href="${stop.href}" tabindex="-1" class="tac-b${now ? ' is-now' : ''}${open ? ' is-open' : ''}"><g>
    ${P(`M${x + w} ${y + 12}l22 20V${F + 2}h-22z`, 'var(--sh)', '', 0, 'opacity=".45"')}${E(x + w / 2 + 5, F + 2, w / 2 + 8, 4.5, 'var(--sd)', 'opacity=".55"')}
    ${P(`M${x + 6} ${y + 6}l-1-15 9 3 1-6 8 4 7-5v26z`, '#fffaf0')}${P(`M${x + 14} ${y - 6}v14M${x + 23} ${y - 8}v16`, 'none', '#cdbf9d', 1.2)}
    ${P(`M${x} ${y + 7}q${w / 2}-9 ${w} 0V${F}H${x}z`, c)}${P(`M${x} ${y + 7}q3-2 7-3V${F}H${x}z`, '#fff', '', 0, 'opacity=".26"')}${P(`M${x + w - 9} ${y + 3.6}q5 1 9 3.4V${F}h-9z`, '#5a3410', '', 0, 'opacity=".24"')}${P(`M${x + 6} ${y + 18}V${F - 5}M${x + w - 6} ${y + 18}V${F - 5}`, 'none', '#8a5c20', 1, 'opacity=".32"')}
    ${R(x, y + 36, w, 112, '#fbf5e4')}${R(x + w - 9, y + 36, 9, 112, '#5a3410', 0, 'opacity=".16"')}${R(x, y + 148, w, 2.5, '#6d4a18', 0, 'opacity=".25"')}
    ${word(x + w / 2, y + 138, 31, stop.id, '#2a2119')}</g></a>`
}

/** Cloth over a round back, in flat steps like the rest of the site: a lit edge, the colour, a shaded one. */
const sides = (x: number, y: number, w: number, h: number) => `${R(x, y, w * 0.15, h, '#fff', 3, 'opacity=".3"')}${R(x + w * 0.74, y, w * 0.26, h, '#4a2a0c', 3, 'opacity=".15"')}${R(x + w * 0.89, y, w * 0.11, h, '#4a2a0c', 2, 'opacity=".2"')}${R(x + 1, y + 1, w - 2, 3, '#fff', 1.5, 'opacity=".4"')}`
/** The oak shelf, edge to edge. */
const board = (a: number, b: number) => `${P(`M${a} ${F - 16}H${b}V${F + 14}H${a}z`, 'var(--top)')}${R(a, F + 14, b - a, 34, 'var(--oak)')}${R(a, F + 14, b - a, 5, '#ffdca4', 0, 'opacity=".4"')}${R(a, F + 39, b - a, 9, '#3d1c06', 0, 'opacity=".26"')}
  ${P(Array.from({ length: Math.ceil((b - a) / 260) }, (_, i) => `M${a + i * 260 + 20} ${F + 27 + (i % 3) * 4}q70 ${i % 2 ? 5 : -5} 150 0t${70} 2`).join(''), 'none', '#6d3c14', 1.6, 'opacity=".45"')}
  ${P(`M${a} ${F + 48}H${b}v18H${a}z`, 'var(--sh)', '', 0, 'opacity=".6"')}`
/** What is written in pencil is not lost: that is what the trail about these files says at its end. */
const pencil = (x: number) => `${P(`M${x + 6} ${F + 5}h78l6 4H${x + 14}z`, 'var(--sd)', '', 0, 'opacity=".45"')}${R(x + 12, F - 6, 58, 11, '#e9b13c')}${R(x + 12, F - 6, 58, 3.4, '#ffd66e')}${R(x + 12, F + 1.6, 58, 3.4, '#b57a14')}${R(x + 5, F - 6, 7, 11, '#c9c3b4')}${R(x - 3, F - 6, 9, 11, '#d8657c', 2)}${P(`M${x + 70} ${F - 6}l15 5.5-15 5.5z`, '#f0d6a4')}${P(`M${x + 79} ${F - 2.7}l6 2.2-6 2.2z`, '#2a2119')}`
const mug = (x: number) => `${P(`M${x + 56} ${F - 48}l22 14v36h-26z`, 'var(--sh)', '', 0, 'opacity=".45"')}${E(x + 32, F + 6, 40, 5, 'var(--sd)', 'opacity=".5"')}<path d="M${x + 52} ${F - 50}q26-4 24 15t-27 18" fill="none" stroke="#a52a1c" stroke-width="9"/>${P(`M${x} ${F - 68}h58l-3 62q-1 11-12 11H${x + 15}q-11 0-12-11z`, '#d2402b')}${P(`M${x + 5} ${F - 60}l2 52`, 'none', '#ff9a7c', 5, 'opacity=".8"')}${P(`M${x + 44} ${F - 66}h14l-3 60q-1 11-12 11h-7q9-2 10-14z`, '#8f1f14', '', 0, 'opacity=".5"')}${E(x + 29, F - 68, 29, 6, '#f08268')}${E(x + 29, F - 67, 25, 4.4, '#3d2114')}
  <g class="tac-st" fill="none" stroke="#fff7e6" stroke-width="5" stroke-linecap="round"><path d="M${x + 20} ${F - 82}q-9-13 0-26t0-26"/><path d="M${x + 37} ${F - 84}q-9-13 0-26t0-26"/></g>`
/** The pills of the first story. The label says what the story says: class W. */
const pills = (x: number) => `${P(`M${x + 44} ${F - 62}l18 14v52h-20z`, 'var(--sh)', '', 0, 'opacity=".45"')}${E(x + 25, F + 6, 30, 4, 'var(--sd)', 'opacity=".5"')}${R(x, F - 66, 46, 70, '#f0962e', 7)}${R(x + 34, F - 66, 12, 70, '#b85a10', 6, 'opacity=".7"')}${R(x - 3, F - 86, 52, 22, '#f6f1e4', 3)}${P([0, 7, 14, 21, 28, 35, 42].map((d) => `M${x + 2 + d} ${F - 83}v16`).join(''), 'none', '#b9ae97', 1.6)}${R(x, F - 50, 46, 38, '#fbf7ea')}<text x="${x + 23}" y="${F - 21}" font-family="Sofia Sans" font-weight="800" font-size="29" fill="#23566b" text-anchor="middle">W</text>${R(x + 5, F - 63, 4, 64, '#fff', 2, 'opacity=".5"')}`
/** The lamp runs on a rail along the wall, and stands over the folder that comes next. */
const rail = (a: number, b: number) => `${R(a, -16, b - a, 9, '#1b1712')}${R(a, -16, b - a, 2, '#f7dfae', 0, 'opacity=".28"')}${P(Array.from({ length: Math.ceil((b - a) / 330) }, (_, i) => `M${a + 120 + i * 330} -24h22v24h-22z`).join(''), '#3a3128')}${R(a, -7, b - a, 9, 'var(--sh)', 0, 'opacity=".5"')}`
const lamp = (x: number) => `<g class="tac-lp">${R(x - 15, -22, 30, 20, '#c9952f', 3)}${R(x - 15, -22, 30, 4, '#ffe6a0', 2, 'opacity=".7"')}${R(x - 3.5, -3, 7, 16, '#1b1712')}${P(`M${x - 46} 50q2-34 30-39h32q28 5 30 39z`, '#e9b13c')}${P(`M${x + 8} 11h8q28 5 30 39h-20q-2-28-18-39z`, '#9a6a12', '', 0, 'opacity=".5"')}${P(`M${x - 37} 40q4-21 19-25`, 'none', '#fff0bd', 5, 'opacity=".9"')}${E(x, 50, 46, 6.5, '#fff6cf')}</g>`
/** Its light, in three soft steps: on the wall behind, and over the folders. */
const light = (x: number, on: string) => `<g class="tac-l ${on}">${[250, 190, 132].map((r) => P(`M${x - 40} 52L${x - r} ${F + 14}H${x + r}L${x + 40} 52z`, '#ffe9a8', '', 0, 'opacity=".13"')).join('')}</g>`

type Put = 'mug' | 'pills' | 'pencil' | number
/** Lays things from left to right: a number is that part of the series, and a word is something somebody left there. */
/** Turned around its foot, so it rests on what stands beside it. */
const lean = (x: number, deg: number, art: string) => `<g transform="rotate(${deg} ${n1(x)} ${F})">${art}</g>`
/** The further from the lamp, the less light: two steps of the same blue shadow, cut at the slant of the light. */
const fade = (x: number, w: number) => `<g class="tac-f">${[380, 720].map((r) => P(`M-1600 -7H${n1(x - r * 0.72)}L${n1(x - r)} ${F + 48}H-1600zM${w + 1600} -7H${n1(x + r * 0.72)}L${n1(x + r)} ${F + 48}H${w + 1600}z`, '#0b2c3a', '', 0, 'opacity=".12"')).join('')}</g>`
function row(w: number, list: Put[], all: Shown[], cls: string): string {
  const wide = (p: number) => 54 + [0, 7, -8, 3, -5, 9, -4][p % 7], size = (p: Put) => (p === 'mug' ? 104 : p === 'pills' ? 74 : p === 'pencil' ? 106 : all[p - 1].stop.file ? 64 : p === 19 ? wide(p) + 30 : wide(p))
  const total = list.reduce<number>((s, p) => s + size(p) + 3, 0)
  let x = (w - total) / 2, art = '', lit = 0
  for (const p of list) {
    if (p === 'mug') art += mug(x + 12)
    else if (p === 'pills') art += pills(x + 13)
    else if (p === 'pencil') art += pencil(x + 10)
    else {
      const s = all[p - 1], h = s.stop.file ? 246 + (p % 3) * 6 : 306 + ((p * 37) % 5) * 7
      if (s.now) lit = x + size(p) / 2
      // SCP-2256 rests on the file before it, the other two on the file after; and the last one of the shelf leans on the row
      art += s.stop.file ? (p === 7 ? lean(x, -5, card(x + 24, h, s)) : lean(x + 36, 5, card(x + 2, h, s))) : p === 19 ? lean(x + 29, -5.5, binder(x + 29, wide(p) - 2, h - 14, p, s)) : binder(x, wide(p) - 1, h, p, s)
    }
    x += size(p) + 3
  }
  return `<svg class="${cls}" viewBox="0 -30 ${w} 516" aria-hidden="true">${rail(-1600, w + 1600)}${lit ? light(lit, 'is-back') : ''}${board(-1600, w + 1600)}${art}${fade(lit || w / 2, w)}${lit ? light(lit, 'is-front') + lamp(lit) : ''}</svg>`
}
/** The whole shelf on a wide screen; on a narrow one, two boards, one over the other. */
export const shelf = (all: Shown[]): string => row(1290, [1, 2, 3, 4, 5, 6, 7, 'pills', 'pencil', 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 'mug'], all, 'is-wide')
  + row(730, [1, 2, 3, 4, 5, 6, 7, 'pills', 'pencil', 8, 9], all, 'is-tall') + row(730, [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 'mug'], all, 'is-tall')
