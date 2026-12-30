// The drawings of SCP-6820: the hall under the building, the core with its plates, the thirteen sinks, the crew in orange, the limbs.
// The thing itself is never drawn. All of it is SVG written here; the plates and the gear are worked out in three dimensions.
import type { Lang } from '../../i18n'
import { esc, type Text } from '../../ui/scp-page'
import { round } from './r6820-sign'

const n1 = (v: number) => String(Math.round(v * 10) / 10)
/** Always the same chance, so the page draws the same twice. */
export function chance(seed: number) {
  let s = seed
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

const TILT = 0.25
const turn = (lat: number, lon: number, r = 1): [number, number, number] => {
  const a = Math.cos(lat) * Math.sin(lon) * r, b = Math.sin(lat) * r, c = Math.cos(lat) * Math.cos(lon) * r
  return [a, -(b * Math.cos(TILT) + -c * Math.sin(TILT)), b * Math.sin(TILT) + c * Math.cos(TILT)]
}
const SHADES = 6
type V = [number, number, number]
/** The same eighty sides as the core in the hall: a solid of twenty, each side cut in four. */
const SIDES: V[][] = (() => {
  const t = (1 + Math.sqrt(5)) / 2, unit = (v: V): V => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] }
  const p = ([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]] as V[]).map(unit)
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
  const mid = (a: V, b: V): V => unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]])
  return f.flatMap(([i, j, k]) => { const a = p[i], b = p[j], c = p[k], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]] })
})()
/** The plates of one half of the core, sorted by how much light they take: one path for each shade. */
export function plates(R: number, spin: number, half: 'up' | 'down' | 'all'): string[] {
  const out: string[] = Array.from({ length: SHADES }, () => ''), c = Math.cos(spin), s = Math.sin(spin), k = Math.cos(TILT), q = Math.sin(TILT)
  SIDES.forEach((side, i) => {
    const high = side[0][1] + side[1][1] + side[2][1]
    if ((half === 'up' && high < 0) || (half === 'down' && high >= 0)) return
    const at = side.map(([x, y, z]): V => { const a = x * c + z * s, b = z * c - x * s; return [a, -(y * k - b * q), y * q + b * k] }), m = [0, 1, 2].map((n) => (at[0][n] + at[1][n] + at[2][n]) / 3)
    if (m[2] < 0.03) return
    const lit = Math.max(0, m[0] * -0.52 + m[1] * -0.6 + m[2] * 0.6) + (((i * 7) % 5) - 2) * 0.03
    out[Math.min(SHADES - 1, Math.max(0, Math.floor(lit * SHADES)))] += `M${at.map((v) => `${n1((v[0] * 0.955 + m[0] * 0.045) * R)} ${n1((v[1] * 0.955 + m[1] * 0.045) * R)}`).join('L')}Z`
  })
  return out
}
const shades = (d: string[], cls: string) => `<g class="${cls}">${d.map((k, i) => `<path class="a-s${i}" d="${k}"/>`).join('')}</g>`
/** The gear round the waist: the half behind the core and the half in front of it. */
export function gear(R: number, spin: number, front: boolean): string {
  const n = 40, w = (Math.PI * 2) / n
  let d = ''
  for (let j = 0; j < n; j++) {
    const l = j * w + spin
    if ((turn(0, l + w / 2)[2] > 0) !== front) continue
    const at = (r: number, q: number, h: number) => { const [a, b] = turn(0, l + w * q, r); return `${n1(a * R)} ${n1(b * R + h)}` }
    d += `M${at(1.05, 0, -9)}L${at(1.05, 1, -9)}L${at(1.05, 1, 15)}L${at(1.05, 0, 15)}Z`
    d += `M${at(1.05, 0.22, -9)}L${at(1.2, 0.27, -9)}L${at(1.2, 0.73, -9)}L${at(1.05, 0.78, -9)}L${at(1.05, 0.78, 15)}L${at(1.2, 0.73, 15)}L${at(1.2, 0.27, 15)}L${at(1.05, 0.22, 15)}Z`
  }
  return d
}
/** The core as it was built, with its eye. After the attempts it has no eye: it was turned inside out, and has a gear round it (worn). */
export const core = (R: number, spin = 0.2, eye = true) => `<circle class="a-core" r="${R}"/>${shades(plates(R, spin, 'all'), 'a-plates')}<circle class="a-rim" r="${R}"/>${eye ? `<g class="a-eye" transform="translate(${n1(-R * 0.4)} ${n1(-R * 0.08)})"><ellipse class="a-lid" rx="${n1(R * 0.25)}" ry="${n1(R * 0.29)}"/><ellipse class="a-iris" rx="${n1(R * 0.17)}" ry="${n1(R * 0.21)}"/><ellipse class="a-lamp" cx="${n1(-R * 0.02)}" rx="${n1(R * 0.055)}" ry="${n1(R * 0.075)}"/></g>` : ''}`
export const worn = (R: number) => `<circle class="a-core" r="${R}"/><path class="a-gear is-back" d="${gear(R, 0.05, false)}"/>${shades(plates(R, 0.62, 'up'), 'a-plates')}${shades(plates(R, 0.05, 'down'), 'a-plates')}<path class="a-gear" d="${gear(R, 0.05, true)}"/>`

const tower = (a: number, y: number, h: number) => `<g transform="translate(${a} ${y})"><path class="a-metal" d="M-13 0L-9 ${-h}H9L13 0Z"/><path class="a-lamp" d="M-17 ${-h - 16}H17V${-h}H-17Z"/><path class="a-line" d="M-12 ${-h * 0.3}H12M-11 ${-h * 0.55}H11M-10 ${-h * 0.8}H10"/></g>`
export interface Hall { c: boolean; soil?: boolean; dead?: boolean; labels?: (k: string) => string }
/** The hall cut in half, as in the plan: the building on top, the lift, the core, and what stands round it. 1000 by 760. */
export function hall(o: Hall): string {
  const r = chance(41)
  const stones = Array.from({ length: 70 }, () => { const a = r() * 1000, b = 130 + r() * 620; return `<ellipse cx="${n1(a)}" cy="${n1(b)}" rx="${n1(3 + r() * 9)}" ry="${n1(2 + r() * 4)}"/>` }).join('')
  const room = 'M150 690V430C150 250 330 182 520 182S890 250 890 430V690Z'
  // section C: a way in, on the left. When it is gone the wall of the hall is whole again
  const way = 'M60 520H176V590H60Z'
  return `<g class="a-hall${o.dead ? ' is-dead' : ''}"><path class="a-soil" d="M-2600 96H2600V1500H-2600Z"/><g class="a-stones">${stones}</g>
    <path class="a-grass" d="M-2600 90H2600V98H-2600Z"/>
    <g class="a-build"><path d="M70 92V34H132V14H204V34H300V92Z"/><path class="a-win" d="M82 46h12v9h-12zM102 46h12v9h-12zM82 64h12v9h-12zM102 64h12v9h-12zM146 26h12v9h-12zM166 26h12v9h-12zM186 26h9v9h-9zM146 46h12v9h-12zM166 46h12v9h-12zM216 46h12v9h-12zM238 46h12v9h-12zM260 46h12v9h-12zM216 64h12v9h-12zM238 64h12v9h-12zM260 64h12v9h-12z"/></g>
    <path class="a-room" d="${room}"/>
    <g class="a-c${o.c ? '' : ' is-gone'}"><path class="a-room" d="${way}"/><path class="a-edge" d="M150 520H60V590H150"/><path class="a-line" d="M60 555H150"/></g>
    <path class="a-edge" d="${room}"/>
    <path class="a-shaft" d="M232 92H262V690H232Z"/><path class="a-metal" d="M236 316H258V350H236Z"/>
    <path class="a-room" d="M330 118H470V160H330Z"/><path class="a-line" d="M344 126V152M358 126V152M372 126V152M386 126V152M400 126V152M414 126V152M428 126V152M442 126V152M456 126V152"/>
    <g class="a-in">
      <path class="a-metal" d="M352 690L392 606H648L688 690Z"/><path class="a-line" d="M382 628H658M371 650H669M361 672H679"/>
      ${tower(312, 690, 236)}${tower(728, 690, 236)}
      <path class="a-metal" d="M768 690V560H860V690Z"/><circle class="a-lamp is-fire" cx="792" cy="594" r="13"/><circle class="a-lamp is-fire" cx="836" cy="594" r="13"/><path class="a-line" d="M768 626H860M768 648H860M768 670H860"/>
      <path class="a-metal" d="M168 690V604H226V690Z"/><path class="a-line" d="M176 620H218M176 636H218M176 652H218M176 668H218"/>
    </g>
    ${o.soil ? `<path class="a-soil is-fall" d="M150 690V430C150 250 330 182 520 182S890 250 890 430V690ZM520 222A208 208 0 0 0 350 550L352 690H688L690 550A208 208 0 0 0 520 222Z" fill-rule="evenodd"/>` : ''}
    <g transform="translate(520 430)">${o.soil ? worn(178) : core(178, 0.2, !o.dead)}</g>
    ${o.labels ? ([['A', 520, 430], ['B', 520, 652], ...(o.c ? [['C', 88, 556]] : []), ['D', 196, 580], ['E', 814, 536], ['F', 728, 410], ['G', 500, 140], ['H', 247, 238]] as [string, number, number][]).map(([k, a, b]) => `<g class="a-tag${k === 'C' ? ' is-c' : ''}" transform="translate(${a} ${b})"><circle r="19"/><text y="7">${o.labels!(k)}</text></g>`).join('') : ''}</g>`
}
export const picture = (cls: string, box: string, inside: string, alt: Text, L: Lang, fit = 'xMidYMid meet') => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}" role="img" aria-label="${esc(alt[L])}">${inside}</svg>`

/** One sink, standing on the ground line. */
const sink = `<path class="a-metal" d="M-16 0L-11 -118H11L16 0Z"/><path class="a-dark" d="M-15 -24H15V-32H-15ZM-14 -50H14V-58H-14ZM-13 -76H13V-84H-13Z"/><circle class="a-lamp" cy="-130" r="14"/>`

/** One black limb wound round a sink: it comes out of the hole, goes across the front, behind, and across the front again. */
function wound(i: number): { back: string; front: string } {
  const w = 25 - (i % 2) * 3, h = i * 5
  const pts: [number, number][] = [[52, 80], [50, 20], [8, -22], [-40, -44 - h], [-8, -76 - h], [36, -92 - h], [2, -122 - h], [-32, -146 - h], [-4, -176 - h], [28, -190 - h], [22, -214 - h]]
  const q: [number, number][] = [], N = 120
  for (let k = 0; k <= N; k++) {
    const t = (k / N) * (pts.length - 1), n = Math.min(pts.length - 2, Math.floor(t)), u = t - n
    const [a, b, c, d] = [pts[Math.max(0, n - 1)], pts[n], pts[n + 1], pts[Math.min(pts.length - 1, n + 2)]]
    const f = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u)
    q.push([f(0), f(1)])
  }
  const side = (s: number, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, m) => {
    const k = a + m, [c, d] = q[Math.min(N, k + 1)], [e, f] = q[Math.max(0, k - 1)], g = Math.hypot(c - e, d - f) || 1, r = w * (1 - (k / N) * 0.88)
    return `${n1(q[k][0] - ((d - f) / g) * r * s)} ${n1(q[k][1] + ((c - e) / g) * r * s)}`
  })
  const piece = (a: number, b: number) => `M${side(1, a, b).join('L')}L${side(-1, a, b).reverse().join('L')}Z`
  // twelve steps from one point to the next; it is behind while it goes from left to right
  return { back: piece(34, 62) + piece(82, 110), front: piece(0, 37) + piece(59, 85) + piece(107, N) }
}
/** Two of the four that go down, held by the black limbs. 600 by 330; the ground line is at 214. */
export function dragged(first: number): string {
  const at = [160, 440]
  return `<path class="a-floor" d="M-900 200H1500V460H-900Z"/>${at.map((a, k) => {
    const i = first + k, { back, front } = wound(i), id = `a-cut-${i}`
    return `<clipPath id="${id}"><path d="M-200 -500H200V6H84A84 21 0 0 1 -84 6H-200Z"/></clipPath><g transform="translate(${a} 236)"><path class="a-crack" d="M-84 6l-30 9 -18 -7 -26 12M84 6l24 12 21 -5 30 14M-40 25l-16 20 -22 6M36 25l10 24 26 12"/><ellipse class="a-hole" cy="6" rx="84" ry="21"/><g clip-path="url(#${id})"><g class="a-drag" style="--d:${[58, 24, 78, 44][i]}px"><g><path class="a-limb" d="${back}"/>${sink}<path class="a-limb" d="${front}"/></g></g></g></g>`
  }).join('')}`
}

/** The crew that came out of the core: too tall, too pale, in orange, each one wrong in its own way. 1200 by 360. */
export function crew(): string {
  const r = chance(977)
  const one = (a: number, i: number) => {
    const h = 208 + r() * 92, lean = (r() - 0.5) * 26, arm = 0.5 + r() * 0.28, neck = 14 + r() * 26, step = 13 + r() * 13, y = -h
    const hip = -h * 0.46, sh = y + neck + 34, tool = i % 3
    const hx = lean + 40 + r() * 16, hy = hip - 10 + arm * 70
    return `<g transform="translate(${n1(a)} 336)">
      <path class="c-suit" d="M-17 ${n1(hip)}L${n1(-step - 9)} -8H${n1(-step + 9)}L2 ${n1(hip + 34)}L${n1(step - 5)} -8H${n1(step + 13)}L18 ${n1(hip)}L${n1(lean + 23)} ${n1(sh)}Q${n1(lean)} ${n1(sh - 13)} ${n1(lean - 23)} ${n1(sh)}Z"/>
      <path class="c-skin" d="M${n1(-step - 12)} -8h24v8h-29zM${n1(step - 8)} -8h24l5 8h-29z"/>
      <path class="c-arm" d="M${n1(lean + 18)} ${n1(sh + 10)}Q${n1(lean + 47)} ${n1((sh + hy) / 2)} ${n1(hx)} ${n1(hy)}"/><path class="c-arm" d="M${n1(lean - 18)} ${n1(sh + 10)}Q${n1(lean - 37)} ${n1(hip - 20)} ${n1(lean - 25 - r() * 9)} ${n1(hip + 46 + r() * 34)}"/>
      <path class="c-neck" d="M${n1(lean)} ${n1(sh)}L${n1(lean * 1.35)} ${n1(y + 18)}"/><ellipse class="c-skin" cx="${n1(lean * 1.4)}" cy="${n1(y + 10)}" rx="${n1(12 + r() * 4)}" ry="${n1(19 + r() * 9)}" transform="rotate(${n1((r() - 0.5) * 44)} ${n1(lean * 1.4)} ${n1(y + 10)})"/>
      <circle class="c-skin" cx="${n1(hx)}" cy="${n1(hy)}" r="6"/>${tool === 0 ? `<path class="c-tool" d="M${n1(hx - 6)} ${n1(hy + 9)}L${n1(hx + 26)} ${n1(hy - 40)}M${n1(hx + 19)} ${n1(hy - 46)}l15 10"/>` : tool === 1 ? `<path class="c-tool" d="M${n1(hx)} ${n1(hy)}V${n1(hy + 26)}"/><path class="c-case" d="M${n1(hx - 21)} ${n1(hy + 20)}h42v27h-42z"/>` : `<path class="c-tool" d="M${n1(hx - 24)} ${n1(hy + 26)}L${n1(hx + 30)} ${n1(hy - 34)}"/>`}</g>`
  }
  return Array.from({ length: 9 }, (_, i) => one(76 + i * 131 + r() * 18, i)).join('') + '<path class="c-ground" d="M-600 336H1800"/>'
}
/** What they welded to the core. Whoever sees it is a civilian. */
export const emblem = `<circle class="e-disc" r="150"/><circle class="e-line" r="134"/><circle class="e-line is-thin" r="66"/><path class="e-line is-thin" d="${round(101, 23.5).map((p) => p.map(([a, b], i) => `${i ? 'L' : 'M'}${n1(a)} ${n1(b)}`).join('')).join('')}"/>
  <path class="e-line" d="M-54 0Q0 -58 54 0Q0 58 -54 0Z"/><circle class="e-fill" r="17"/>${[45, 135, 225, 315].map((a) => `<rect class="e-weld" x="-11" y="-160" width="22" height="22" transform="rotate(${a})"/>`).join('')}`

/** A slice of the sequence they managed to read. */
export function gene(): string {
  const r = chance(6)
  let a = 0, d = ''
  while (a < 1200) { const w = 2 + r() * 12; d += `<rect class="g-${Math.floor(r() * 4)}" x="${n1(a)}" y="${r() > 0.86 ? 14 : 0}" width="${n1(w)}" height="${r() > 0.8 ? 46 : 60}"/>`; a += w + (r() > 0.8 ? 7 : 1.4) }
  return d
}
/** A person seen from behind in the lift. */
export const rider = '<path d="M-26 74V38C-26 18 -16 10 0 10S26 18 26 38V74Z"/><circle cy="-6" r="14"/>'
