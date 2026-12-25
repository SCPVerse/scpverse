// P10. What is around the rooms: hills, the roof and the library outside; earth, roots, bones and pipes below.
import { C, dk, E, K, lt, many, P, R, S } from './site-art'
import type { Plan } from './rooms-plan'
import type { Lang } from '../i18n'

const STRATA = ['#8a5a3e', '#74493a', '#5f3c33', '#4b3130', '#3a2a2f', '#2b232c', '#1e1b26', '#14141d']
const wave = (W: number, y: number, a: number, k: number) => {
  const n = Math.max(3, Math.round(W / 180))
  const s = W / n
  return `M0 ${y}${many(n, (i) => `Q${(i * s + s / 2).toFixed(0)} ${y + (((i * 7 + k * 5) % 3) - 1) * a} ${((i + 1) * s).toFixed(0)} ${y + (((i * 3 + k) % 3) - 1) * a * 0.3}`)}`
}
const pine = (x: number, y: number, h: number, c: string) => R(x - 2, y - 6, 4, 8, '#4a2f22') + many(3, (i) => P(`M${x - h * (0.24 - i * 0.055)} ${y - 4 - i * h * 0.26}L${x} ${y - h * (0.55 + i * 0.225)}L${x + h * (0.24 - i * 0.055)} ${y - 4 - i * h * 0.26}z`, i % 2 ? lt(c, 0.07) : c)) + g3(x, y, h)
/** Snow on the branches; only shown in winter. */
const g3 = (x: number, y: number, h: number) => `<g class="wn">${many(3, (i) => P(`M${x - h * (0.1 - i * 0.02)} ${y - h * (0.36 + i * 0.22)}L${x} ${y - h * (0.55 + i * 0.225)}L${x + h * (0.1 - i * 0.02)} ${y - h * (0.36 + i * 0.22)}q-${h * 0.05} 5-${h * 0.1} 0t-${h * 0.1} 0z`, '#f4f8fb'))}</g>`

/** Hills on the horizon; they go from side to side of the screen, wider than the building on a tablet. */
export const hills = ({ W, ground: g }: Plan) => `<svg class="hills" viewBox="0 0 ${W} ${g}" preserveAspectRatio="none">${P(`M0 ${g}V${g - 190}L${W * 0.1} ${g - 300}L${W * 0.2} ${g - 210}L${W * 0.33} ${g - 330}L${W * 0.5} ${g - 220}L${W * 0.66} ${g - 350}L${W * 0.8} ${g - 250}L${W * 0.92} ${g - 330}L${W} ${g - 270}V${g}z`, 'var(--hill1)') + P(`${wave(W, g - 150, 40, 1)}V${g}H0z`, 'var(--hill2)') + P(`${wave(W, g - 62, 22, 2)}V${g}H0z`, 'var(--hill3)')}</svg>`
/** Trees, roof and library: on the ground. */
function outside(p: Plan): string {
  const g = p.ground
  const wide = p.kind === 'wide'
  const m = p.slots.monitor
  const hall = p.halls[0]
  const l = p.lib
  const t = wide ? 58 : m.y + 118
  return ''
    + (wide ? [24, 62, 1134, 1430].map((x, i) => pine(x, g + 2, [130, 92, 74, 150][i], '#234a41')).join('') : [16, 44, 382].map((x, i) => pine(x, g + 2, [104, 70, 60][i], '#234a41')).join(''))
    // the machine room of the lift, on the roof
    + R(p.shaft.x - 8, g - (wide ? 150 : 96), p.shaft.w + 16, wide ? 152 : 98, '#4b4038') + R(p.shaft.x - 13, g - (wide ? 160 : 104), p.shaft.w + 26, 10, '#6b5d52') + R(p.shaft.x - 13, g - (wide ? 163 : 107), p.shaft.w + 26, 4, '#f4f8fb', 2, 'class="wn"')
    // walls and roof of the building
    + (wide ? R(m.x - 10, g - 74, hall.w + 20, 76, '#4b4038') + R(486, t - 10, 642, 344, '#4b4038') + R(478, t - 20, 658, 12, '#6b5d52') + R(478, t - 24, 658, 5, '#f4f8fb', 2, 'class="wn"') + S(`M1040 ${t - 20}V${t - 84}M1026 ${t - 70}h28M1030 ${t - 58}h20`, '#6b5d52', 4) + C(1040, t - 86, 4, '#ff4a33', 'class="a-blink"') + R(560, t - 44, 54, 24, '#6b5d52', 2) + R(566, t - 38, 42, 12, '#4b4038') + R(640, t - 36, 30, 16, '#5b4d43', 2) + S(`M900 ${t - 20}v-18l16-10`, '#6b5d52', 5) + E(925, t - 52, 16, 9, '#d9cdb0', `transform="rotate(-34 925 ${t - 52})"`)
      : R(m.x - 7, g - 56, hall.w + 14, 58, '#4b4038'))
    // the library: brick, a pitched roof and a tree
    + R(l.x, l.y, l.w, l.h, '#8a4634') + many(Math.floor(l.h / 22), (i) => many(Math.floor(l.w / 34), (j) => ((i * 5 + j * 3) % 7 < 2 ? R(l.x + 3 + j * 34 + (i % 2) * 12, l.y + 6 + i * 22, 16, 6, '#a35a44') : ''))) + P(`M${l.x - 14} ${l.y + 3}L${l.x + l.w / 2} ${l.y - (wide ? 58 : 36)}L${l.x + l.w + 14} ${l.y + 3}z`, '#5a2a24') + P(`M${l.x - 14} ${l.y + 3}L${l.x + l.w / 2} ${l.y - (wide ? 58 : 36)}L${l.x + l.w + 14} ${l.y + 3}l-9 0L${l.x + l.w / 2} ${l.y - (wide ? 49 : 29)}L${l.x - 5} ${l.y + 3}z`, '#f4f8fb', '', 0, 'class="wn"') + C(l.x + l.w / 2, l.y - (wide ? 20 : 10), wide ? 12 : 7, '#f0d3a2') + P(`M${l.x + l.w / 2 - 6} ${l.y - (wide ? 17 : 7)}q3-4 6-1 3-3 6 1v-7q-3-3-6 0-3-3-6 0z`, '#8a4634')
}

/** Earth and everything lost in it. */
function earth(p: Plan): string {
  const { W, H, ground: g } = p
  const wide = p.kind === 'wide'
  const step = (H - g) / STRATA.length
  const stones = many(wide ? 150 : 70, (i) => { const x = (i * 97.3) % W; const y = g + 26 + ((i * 211.7) % (H - g - 60)); const d = Math.min(1, (y - g) / (H - g)); return E(x, y, 3 + (i % 5) * 1.6, 2.4 + (i % 3) * 1.4, d < 0.5 ? '#9a6e52' : '#4a4558', 'opacity=".34"') })
  const roots = (x: number, k: number) => S(`M${x} ${g + 4}q6 16-3 30t4 ${22 + k * 6}M${x - 1} ${g + 22}q-12 8-16 22M${x + 1} ${g + 30}q12 5 15 17`, '#5a3a28', 3)
  const bones = wide ? `<g transform="translate(838 1690)">${S('M40 92q60-46 130-34t112 0 74 30', '#d9c7a4', 6)}${many(11, (i) => S(`M${96 + i * 17} ${66 - Math.sin((i / 10) * 3.1) * 10}q${i < 5 ? -8 : 8} 18 0 ${36 - Math.abs(i - 5) * 3}`, '#d9c7a4', 4))}${P('M2 84q4-24 30-22 20 2 26 18-2 14-18 16l-34 6q-8-6-4-18z', '#d9c7a4')}${C(30, 76, 5, '#4b3130')}${S('M6 96l4-6 5 5 5-6 5 5 5-6 5 4', '#4b3130', 1.8)}${S('M120 104l-8 22 12 6M262 104l10 22-12 6', '#d9c7a4', 5)}</g>` : ''
  const ammonite = (x: number, y: number, r: number) => C(x, y, r, '#c9a27a') + S(`M${x} ${y}q${r * 0.3}-${r * 0.3} ${r * 0.36} 0t-${r * 0.5} ${r * 0.4}-${r * 0.3}-${r * 0.9} ${r * 0.95}-${r * 0.3} ${r * 0.3} ${r}`, '#7a5238', 2.4)
  const lost = wide
    ? ammonite(1340, 790, 26) + S('M1296 852h34M1300 846v12M1326 846v12', '#d9c7a4', 5) + R(1364, 838, 30, 24, '#8a6a4a', 2) + R(1364, 846, 30, 4, '#c9a24a') + C(1379, 850, 3, '#ffcf5a') + ammonite(44, 1130, 18) + ammonite(1322, 1486, 0) + `<g transform="translate(30 1700)">${P('M0 0h26v9q0 6 14 8v8H0z', '#4a2f22')}${R(0, 24, 40, 4, K)}</g>` + `<g transform="translate(26 2140) rotate(-14)">${R(0, 0, 40, 10, '#6b7a80', 5)}${P('M40 0l12 5-12 5z', '#c2412d')}</g>` + many(7, (i) => P(`M${22 + (i % 3) * 14} ${2640 + i * 38}l6-11 6 11-6 14z`, ['#5f8fd0', '#8f6fd0', '#5fb8be'][i % 3], '', 0, 'opacity=".55"'))
    : many(4, (i) => ammonite(i % 2 ? 388 : 50, g + 400 + i * 1050, 9))
  return P(`M0 ${g}H${W}V${H}H0z`, STRATA[0]) + STRATA.map((c, i) => (i ? P(`${wave(W, g + i * step, 26, i)}V${H}H0z`, c) + S(wave(W, g + i * step + 9, 26, i), lt(c, 0.07), 3) : '')).join('')
    + R(0, g, W, 7, 'var(--turf)') + P(`${wave(W, g + 14, 9, 4)}V${g}H0z`, 'var(--turf)', '', 0, 'opacity=".8"') + many(Math.floor(W / 70), (i) => roots(20 + i * 70 + ((i * 29) % 30), i % 3)) + stones + bones + lost + R(0, g, W, H - g, '#0b0d26', 0, 'class="ne"')
}

/** Concrete around the halls, the shaft, and the pipes between floors. */
function works(p: Plan, L: Lang): string {
  const wide = p.kind === 'wide'
  const { x, w } = p.shaft
  const top = p.ground - (wide ? 146 : 92)
  const bottom = p.halls[p.halls.length - 1].y + p.halls[p.halls.length - 1].h + 40
  const shaft = R(x - 7, top, w + 14, bottom - top, '#8f8579') + R(x, top + 6, w, bottom - top - 12, '#1d1512') + S(`M${x + w * 0.2} ${top + 8}V${bottom - 8}M${x + w * 0.8} ${top + 8}V${bottom - 8}`, '#4a3c33', 3) + many((bottom - top) / 46, (i) => S(`M${x + 3} ${top + 24 + i * 46}h${w - 6}`, '#33271f', 2)) + many(p.halls.length * 2, (i) => C(x + w - 4, top + 60 + (i * (bottom - top - 100)) / (p.halls.length * 2), 2.2, '#ffcf5a'))
  const halls = p.halls.map((h, i) => {
    const wall = ['#c9b99a', '#cda869', '#a9b088', '#cfb89c', '#8f9792', '#6f6470'][i]
    const lamps = Math.max(2, Math.round(h.w / (wide ? 200 : 150)))
    const y1 = h.y + h.h
    const doors = many(wide ? 6 : 2, (d) => { const dx = h.x + h.w * (wide ? 0.32 + d * 0.125 : 0.62 + d * 0.24); return R(dx - 2, y1 - (wide ? 45 : 37), wide ? 28 : 22, wide ? 41 : 33, dk(wall, 0.45)) + R(dx, y1 - (wide ? 43 : 35), wide ? 24 : 18, wide ? 39 : 31, dk(wall, 0.24)) + C(dx + (wide ? 20 : 15), y1 - (wide ? 22 : 18), 1.6, '#ffcf5a') })
    return R(h.x - 24, h.y - 8, h.w + 32, h.h + 16, '#8f8579') + R(x + w - 2, h.y, h.x - x - w + 4, h.h, dk(wall, 0.35)) + R(h.x - 12, h.y, h.w + 12, h.h, wall) + R(h.x - 12, h.y, h.w + 12, 5, dk(wall, 0.4)) + R(h.x - 12, y1 - h.h * 0.36, h.w + 12, h.h * 0.36, dk(wall, 0.16)) + S(`M${h.x - 12} ${h.y + 10}H${h.x + h.w}`, dk(wall, 0.3), 3) + doors + R(h.x - 12, y1 - 5, h.w + 12, 5, dk(wall, 0.55))
      + many(lamps, (k) => { const lx = h.x + ((k + 0.5) * h.w) / lamps; return R(lx - 17, h.y + 5, 34, 4, '#fffbe6', 2) + P(`M${lx - 16} ${h.y + 9}L${lx - 42} ${y1 - 5}h84L${lx + 16} ${h.y + 9}z`, '#fffbe6', '', 0, `class="hl" opacity="${i > 4 ? 0.1 : 0.2}"`) }) + R(h.x - 12, h.y, h.w + 12, h.h, '#0b1030', 0, 'class="nd"')
  }).join('')
  // the way down goes on under the last floor
  const under = wide ? R(406, p.deep + 8, 800, 6, '#2b232c') + many(12, (i) => S(`M${440 + i * 64} ${p.deep + 16}v${14 + ((i * 7) % 5) * 9}`, '#2b232c', 5))
    // SCP-2317's seven chains go down to something the drawing only hints at
    + P(`M150 ${p.H}Q330 ${p.H - 150} 700 ${p.H - 128}T1210 ${p.H}z`, '#1d1a29') + S(`M210 ${p.H - 40}Q400 ${p.H - 132} 700 ${p.H - 118}`, '#29243a', 4) + many(7, (i) => S(`M${470 + i * 104} ${p.deep + 14}Q${450 + i * 96} ${p.H - 170} ${380 + i * 104} ${p.H - 70 - Math.sin((i / 6) * 3.1) * 40}`, '#4a4560', 5, 'stroke-dasharray="9 8"')) : ''
  return shaft + halls + under + (L ? '' : '')
}
export const ground = (p: Plan, L: Lang): string => `<svg class="bg" viewBox="0 0 ${p.W} ${p.H}" preserveAspectRatio="none" aria-hidden="true">${outside(p)}${earth(p)}${works(p, L)}</svg>`

/** Sun or moon, stars and clouds; they sit behind the title too. */
export const cloud = (s: number) => `<svg viewBox="0 0 200 70" width="${200 * s}" aria-hidden="true">${P('M20 62q-20-2-16-18 6-14 24-10 6-26 34-24 22 0 30 18 20-10 32 6 6-4 16 0 14-4 24 8 26-4 28 12 0 8-10 8z', 'var(--cloud)')}</svg>`
