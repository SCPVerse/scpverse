// SCP-871: the crew across the table, the wall behind them and the arm that brings the fork.
import type { Lang } from '../../i18n'
import { rnd } from '../../views/tapes/kit'
import { ENOUGH, NAMES, T, WISH, type Who } from './lines'

const INK = '#2b1c18'
const line = (d: string, w = 3.4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const fill = (d: string, c: string, more = '') => `<path d="${d}" fill="${c}"${more}/>`
const dot = (x: number, y: number, r: number, c: string, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}"/>`
interface Look { skin: string; dark: string; coat: string; low: string; hair: string }
export const LOOK: Look[] = [
  { skin: '#8d5638', dark: '#6f3f27', coat: '#2f8078', low: '#246861', hair: '#231614' },
  { skin: '#e0b08c', dark: '#c18e69', coat: '#e9e2d2', low: '#cfc6b2', hair: '#9a958c' },
  { skin: '#c78c63', dark: '#a86f49', coat: '#d49a35', low: '#b37e24', hair: '#3c2419' },
  { skin: '#6b4230', dark: '#523022', coat: '#33415c', low: '#263149', hair: '#191212' },
]
/** Four faces each: waiting, chewing, sighing, surprised. */
const face = (l: Look, o: { brow?: string; mouth?: string; lid?: number }) => {
  const eye = (y = 0, r = 4.4) => dot(82, 92 + y, r, INK, r * 1.25) + dot(118, 92 + y, r, INK, r * 1.25) + dot(83.5, 90 + y, 1.3, '#fff') + dot(119.5, 90 + y, 1.3, '#fff')
  const lid = o.lid ? fill(`M74 ${86 + o.lid}h16v-9h-16zM110 ${86 + o.lid}h16v-9h-16z`, l.skin) + line(`M75 ${86 + o.lid}h14M111 ${86 + o.lid}h14`, 2.6) : ''
  return `<g class="f-n"><g class="ck-eye">${eye()}</g>${lid}${line(o.brow ?? 'M74 79q8-5 15-1M111 78q8-4 15 1', 4, l.hair)}${line(o.mouth ?? 'M88 120q12 6 24 0')}</g>
    <g class="f-c">${line('M75 93q7 6 14 0M111 93q7 6 14 0')}${line('M74 80q8-4 15 0M111 80q8-4 15 0', 4, l.hair)}<g class="ck-chew">${dot(121, 114, 12, l.skin)}${line('M90 120q9 3 18-1')}</g></g>
    <g class="f-s">${line('M75 91q7 5 14 1M111 92q7 4 14-1')}${line('M73 82q8-1 15-6M112 76q7 5 15 6', 4, l.hair)}${line('M91 122q9-6 18 0')}</g>
    <g class="f-w">${dot(82, 92, 8.5, '#fff')}${dot(118, 92, 8.5, '#fff')}${dot(82, 94, 4.2, INK)}${dot(118, 94, 4.2, INK)}${line('M73 74q8-7 16-3M111 71q8-4 16 3', 4, l.hair)}${dot(100, 122, 6, '#5a1f1a', 7)}</g>`
}
const skull = (l: Look) => dot(61, 96, 7, l.dark, 10) + dot(139, 96, 7, l.dark, 10) + fill('M62 82Q61 44 100 43Q139 44 138 82V100Q135 139 100 141Q65 139 62 100z', l.skin) + line('M99 96q-6 10 3 11', 3, l.dark)
const chest = (l: Look) => fill('M4 236Q4 176 58 166L82 156H118L142 166Q196 176 196 236z', l.coat) + fill('M84 134h32v24q-16 14-32 0z', l.dark)

const DRAW: string[] = [
  // Dalva: a yellow scarf, big earrings, never sits still
  (() => {
    const l = LOOK[0]
    return `${chest(l)}${fill('M80 158l20 24l20-24l8 6l-28 40l-28-40z', l.low)}${dot(150, 200, 9, '#f3d9a0')}<g class="ck-hd">${fill('M56 78Q50 22 100 20Q150 22 144 78Q146 96 138 100H62Q54 96 56 78z', l.hair)}${skull(l)}${fill('M60 74Q58 44 100 40Q142 44 140 74Q100 56 60 74z', '#e9b33a')}${fill('M60 74Q58 34 88 30Q70 8 100 6Q130 8 112 30Q142 34 140 74Q100 50 60 74z', '#e9b33a')}${line('M70 62q12-20 34-22M130 60q-8-16-24-20', 2.4, '#bf8a1e')}${dot(60, 112, 5.5, '#f6e7c3')}${dot(140, 112, 5.500, '#f6e7c3')}${face(l, { mouth: 'M85 117q15 12 30 0' })}</g>`
  })(),
  // Anselmo: a tie, glasses, a moustache that has been measured
  (() => {
    const l = LOOK[1]
    return `${chest(l)}${fill('M100 160l-9 11l5 9l-7 52h22l-7-52l5-9z', '#8a2433')}${fill('M82 156l18 14l-14 14l-12-20zM118 156l-18 14l14 14l12-20z', '#fffaf0')}${line('M146 196h26M146 196v28', 2.600, l.low)}${line('M154 190v14M162 190v14', 4, '#35506e')}<g class="ck-hd">${fill('M60 84Q56 46 74 40Q64 62 68 84zM140 84Q144 46 126 40Q136 62 132 84z', l.hair)}${skull(l)}${fill('M60 78Q58 62 66 54Q70 70 66 84zM140 78Q142 62 134 54Q130 70 134 84z', l.hair)}${face(l, { brow: 'M73 76h16M111 76h16', mouth: 'M92 125h16' })}<g fill="rgb(255 255 255 / .28)" stroke="${INK}" stroke-width="3"><rect x="68" y="81" width="27" height="22" rx="8"/><rect x="105" y="81" width="27" height="22" rx="8"/><path d="M95 90h10" fill="none"/></g>${fill('M80 117Q90 106 100 112Q110 106 120 117Q110 121 100 117Q90 121 80 117z', '#7f7a72')}</g>`
  })(),
  // Teco: half asleep, the hair of somebody who came straight from a party
  (() => {
    const l = LOOK[2]
    return `${chest(l)}${fill('M76 158Q100 186 124 158L134 166Q100 206 66 166z', l.low)}${line('M88 184v26M112 184v26', 3, '#f6e7c3')}<g class="ck-hd">${fill('M58 90Q44 66 60 50Q54 30 78 32Q88 12 106 26Q128 14 134 36Q156 40 146 64Q152 82 142 92Q138 70 126 66Q96 74 74 64Q62 72 58 90z', l.hair)}${skull(l)}${fill('M61 78Q56 40 100 38Q146 40 139 78Q134 62 120 58Q112 70 98 60Q86 72 76 60Q64 64 61 78z', l.hair)}${face(l, { lid: 5, brow: 'M73 80q8-3 16 0M111 80q8-3 16 0', mouth: 'M90 122h18' })}</g>`
  })(),
  // Ivone: the guard. The cap stays on, even at the table
  (() => {
    const l = LOOK[3]
    return `${chest(l)}${fill('M80 157l20 18l20-18l9 6l-24 28h-10l-24-28z', l.low)}${fill('M140 188l14 4l-2 16l-12 8l-12-8l-2-16z', '#d8b24a')}${line('M34 190v40M166 186v44', 3, l.low)}<g class="ck-hd">${fill('M60 104Q52 70 62 58H138Q148 70 140 104L132 112V74H68V112z', l.hair)}${skull(l)}${fill('M54 72Q50 26 100 24Q150 26 146 72Q100 54 54 72z', l.coat)}${fill('M54 72Q100 50 146 72Q142 82 100 72Q58 82 54 72z', '#141a28')}${dot(100, 46, 8, '#d8b24a')}${face(l, { mouth: 'M88 118q14 8 26-2' })}</g>`
  })(),
]
export const person = (w: Who) => `<svg viewBox="0 0 200 236" aria-hidden="true">${DRAW[w]}</svg>`

export const card = (w: Who, L: Lang, over = false) => `<b>${NAMES[w]}</b><span>${(over ? ENOUGH : WISH[w])[L]}</span>`

export const wall = (L: Lang) => {
  const bolt = (x: number, y: number) => dot(x, y, 4, '#6f6a61')
  return `<div class="ck-wall" aria-hidden="true"><svg class="ck-door" viewBox="0 0 300 420" preserveAspectRatio="xMidYMax meet"><path d="M0 0h300v420H0z" fill="#8f897d"/><path d="M14 14h272v406H14z" fill="#6f8a88"/><path d="M30 32h240v388H30z" fill="#7d9997"/><path d="M92 62h116v66H92z" fill="#2c3534"/><path d="M98 68h104v54H98z" fill="#c8d6cf"/><path d="M98 68h54l-34 54H98z" fill="#fff" opacity=".35"/>${line('M118 62v66M150 62v66M182 62v66', 5, '#4d5f5e')}${[24, 276].map((x) => [28, 120, 212, 304].map((y) => bolt(x, y)).join('')).join('')}<path d="M236 220h26v46h-26z" fill="#4d5f5e"/>${line('M249 236h-34', 9, '#d3d6d2')}</svg>
    <svg class="ck-cam" viewBox="0 0 90 70"><path d="M8 0h14v22H8z" fill="#7b766c"/><g class="ck-camh"><path d="M6 18l56 14l-6 24l-56-14z" fill="#e8e2d4"/><path d="M62 30l14 6l-5 20l-14-2z" fill="#3b3835"/><circle cx="70" cy="46" r="6" fill="#8fb3bd"/><circle cx="16" cy="30" r="3" fill="#c22f1d"/></g></svg>
    <svg class="ck-clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#2b2522"/><circle cx="50" cy="50" r="42" fill="#fbf6ea"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 12v${i % 3 ? 5 : 10}" stroke="#2b2522" stroke-width="${i % 3 ? 2 : 4}" transform="rotate(${i * 30} 50 50)"/>`).join('')}<path class="ck-hh" d="M50 54V28" stroke="#2b2522" stroke-width="6" stroke-linecap="round"/><path class="ck-mh" d="M50 56V17" stroke="#2b2522" stroke-width="4" stroke-linecap="round"/><path class="ck-sh" d="M50 60V14" stroke="#a5162a" stroke-width="1.800"/><circle cx="50" cy="50" r="4" fill="#a5162a"/></svg><span class="ck-since"></span></div>
    <button type="button" class="ck-photo" hidden aria-label="${T.photo[L]}"><img alt=""><span>${T.yesterday[L]}</span></button>`
}
export const binSvg = (L: Lang) => `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M14 34h72l-8 82H22z" fill="#8f9698"/><path d="M14 34h30l-4 82H22z" fill="#a9b0b1"/><path d="M12 30h76v8H12z" fill="#6c7375"/><g class="ck-lid"><path d="M10 30Q12 12 50 12Q88 12 90 30z" fill="#7d8486"/><path d="M42 12q0-8 8-8t8 8" fill="none" stroke="#5c6365" stroke-width="5"/></g></svg><span>${T.napkins[L]}</span>`

// ------------------------------------------------ the arm
export interface Arm { set(x: number, y: number, bite: number, colour?: string): void; lay(): void; at: { x: number; y: number; k: number }; mouth: { x: number; y: number }; rest: { x: number; y: number }; show(on: boolean): void }
const NS = 'http://www.w3.org/2000/svg'
/** One sleeve, one hand and one fork, drawn between a shoulder and the place the tines are at. */
export function arm(host: SVGSVGElement, w: Who, shoulder: { x: number; y: number }, mouth: { x: number; y: number }, rest: { x: number; y: number }, u: number, bow = 24): Arm {
  const l = LOOK[w]
  const g = document.createElementNS(NS, 'g')
  g.innerHTML = `<path class="sl0" fill="none" stroke="${l.low}" stroke-linecap="round" stroke-linejoin="round"/><path class="sl" fill="none" stroke="${l.coat}" stroke-linecap="round" stroke-linejoin="round"/><g class="hd"><g class="fk"><path d="M0 0V26" stroke="#8f979a" stroke-width="3.400" stroke-linecap="round"/><path d="M-5 -15V-5Q-5 1 0 1Q5 1 5 -5V-15M-1.700 -15V-3M1.700 -15V-3" fill="none" stroke="#a4acaf" stroke-width="2"/><rect class="mo" x="-8" y="-21" width="16" height="13" rx="4"/></g><path d="M-10 -5Q-11 -12 -3 -12H9Q17 -11 17 -2V8Q16 17 6 17H-2Q-10 16 -10 8z" fill="${l.skin}"/><path d="M-10 -2h13M-10 4h13M-9 10h12" stroke="${l.dark}" stroke-width="2.200" stroke-linecap="round"/><path d="M-8 -11Q-13 -17 -7 -20Q0 -21 6 -11z" fill="${l.skin}"/></g>`
  host.append(g)
  const [s0, s1] = [g.querySelector('.sl0')!, g.querySelector('.sl')!]
  const hd = g.querySelector('.hd')!
  const fk = g.querySelector('.fk')!
  const mo = g.querySelector<SVGElement>('.mo')!
  s0.setAttribute('stroke-width', String(31 * u))
  s1.setAttribute('stroke-width', String(26 * u))
  const at = { x: rest.x, y: rest.y, k: 0 }
  const me: Arm = {
    at, mouth, rest,
    set(x, y, bite, colour) {
      Object.assign(at, { x, y })
      // near the plate the tines point down, near the mouth they point at it
      const up = Math.max(0, Math.min(1, (rest.y - y) / Math.max(30, rest.y - mouth.y)))
      const t = -150 + 72 * up
      const a = (t * Math.PI) / 180
      const len = 27 * u
      const hx = x - Math.sin(a) * len
      const hy = y + Math.cos(a) * len
      const wx = hx + 13 * u
      const wy = hy + 3 * u
      const d = `M${shoulder.x} ${shoulder.y}Q${Math.max(shoulder.x, wx) + bow * u} ${(shoulder.y + wy) / 2 + 26 * u} ${wx} ${wy}`
      s0.setAttribute('d', d)
      s1.setAttribute('d', d)
      hd.setAttribute('transform', `translate(${hx} ${hy}) scale(${u})`)
      fk.setAttribute('transform', `rotate(${t}) translate(0 -12)`)
      mo.style.display = bite ? '' : 'none'
      if (colour) mo.style.fill = colour
    },
    lay() { me.set(rest.x, rest.y, 0) },
    show(on) { g.style.display = on ? '' : 'none' },
  }
  me.lay()
  return me
}
/** The stains of the concrete, once, as a background. */
export function concrete(): string {
  let s = ''
  for (let i = 0; i < 70; i++) s += `<ellipse cx="${(rnd(i) * 900).toFixed(0)}" cy="${(rnd(i + 90) * 600).toFixed(0)}" rx="${(20 + rnd(i + 5) * 90).toFixed(0)}" ry="${(8 + rnd(i + 7) * 30).toFixed(0)}" fill="${i % 2 ? '#fff' : '#5d564b'}" opacity="${(0.02 + rnd(i + 3) * 0.035).toFixed(3)}"/>`
  for (let i = 0; i < 90; i++) s += `<circle cx="${(rnd(i + 11) * 900).toFixed(0)}" cy="${(rnd(i + 190) * 600).toFixed(0)}" r="${(0.8 + rnd(i + 2) * 2).toFixed(1)}" fill="#5d564b" opacity=".25"/>`
  const seams = `<path d="M0 200H900M0 400H900M300 0V200M600 200V400M150 400V600M750 400V600" stroke="#8f8778" stroke-width="2" opacity=".55"/>`
  const holes = [[40, 40], [260, 40], [340, 160], [560, 240], [640, 360], [190, 560], [710, 440]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#a79f90"/><circle cx="${x}" cy="${y}" r="3" fill="#7d7568"/>`).join('')
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" width="900" height="600">${s}${seams}${holes}</svg>`)}")`
}
