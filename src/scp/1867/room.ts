// SCP-1867 for the rest of the site: its room in the building, its cover, and the slug as a flat drawing.
// It is an ordinary sea slug, so it is never dressed. What is his (the hat, the chair, the gilt frame) stands around it.
import { at, books, box, C, clock, dk, E, glow, lamp, lt, man, many, P, R, S, shade, type Draw } from '../../views/rooms/art'
import { C as Co, E as El, G, O, P as Pa, R as Re, S as St, X, type Emblem } from '../../ui/cover-ink'
import type { Text } from '../../ui/scp-page'

const WIDE = [0.055, 0.078, 0.084, 0.092, 0.103, 0.105, 0.1, 0.086, 0.066, 0.042, 0.02, 0.003]
/** The slug from above, `L` long, middle at x, y, nose to the left before turning. Plain inks, no ids. */
export function flatSlug(x: number, y: number, L: number, turn = 0, bend = 0.5): string {
  const n = WIDE.length
  const p: [number, number, number][] = []
  let a = bend * 0.9
  let px = 0
  let py = 0
  for (let i = 0; i < n; i++) {
    p.push([px, py, a])
    px += (Math.cos(a) * L) / (n - 1)
    py += (Math.sin(a) * L) / (n - 1)
    a -= (bend * 2.3) / (n - 1) - (i > n * 0.6 ? (bend * 5) / (n - 1) : 0)
  }
  const mx = p.reduce((s, q) => s + q[0], 0) / n
  const my = p.reduce((s, q) => s + q[1], 0) / n
  const f = (v: number) => v.toFixed(1)
  const pt = (i: number, u: number, k = 1): [number, number] => [p[i][0] - mx - Math.sin(p[i][2]) * WIDE[i] * L * u * k, p[i][1] - my + Math.cos(p[i][2]) * WIDE[i] * L * u * k]
  /** A soft line through the points. */
  const run = (q: [number, number][], first = 'M') => q.slice(1).reduce((d, c, i) => {
    const b = q[i]
    return `${d}Q${f(b[0])} ${f(b[1])} ${f((b[0] + c[0]) / 2)} ${f((b[1] + c[1]) / 2)}`
  }, `${first}${f(q[0][0])} ${f(q[0][1])}`) + `L${f(q[q.length - 1][0])} ${f(q[q.length - 1][1])}`
  const idx = Array.from({ length: n }, (_, i) => i)
  const skin = (k: number) => `${run(idx.map((i) => pt(i, 1, k)))}${run([...idx].reverse().map((i) => pt(i, -1, k)), 'L')}Q${f(pt(0, 0)[0] - Math.cos(p[0][2]) * L * 0.07 * k)} ${f(pt(0, 0)[1] - Math.sin(p[0][2]) * L * 0.07 * k)} ${f(pt(0, 1, k)[0])} ${f(pt(0, 1, k)[1])}z`
  const line = (u: number) => run(idx.slice(1, -1).map((i) => pt(i, u)))
  const horn = (u: number) => {
    const [hx, hy] = pt(1, u * 0.5)
    const b = p[1][2] + Math.PI - u * 0.75
    return S(`M${f(hx)} ${f(hy)}L${f(hx + Math.cos(b) * L * 0.1)} ${f(hy + Math.sin(b) * L * 0.1)}`, '#ee5a24', L * 0.03)
  }
  const [gx, gy] = pt(7, 0)
  const gill = many(7, (i) => {
    const b = p[7][2] + ((i - 3) / 7) * 5.2
    const ex = gx + Math.cos(b) * L * 0.115
    const ey = gy + Math.sin(b) * L * 0.115
    return S(`M${f(gx)} ${f(gy)}L${f(ex)} ${f(ey)}`, i % 2 ? '#ee5a24' : '#ff8a4a', L * 0.026)
  })
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${turn})">${P(skin(1.22), '#f0622a')}${P(skin(0.98), '#0c1418')}${[-0.62, 0, 0.62].map((u) => S(line(u), '#2fd584', L * 0.015)).join('')}${gill}${horn(1)}${horn(-1)}</g>`
}

export const ink1867: [string, string] = ['#d8b987', '#7a2e1f']
export const hear1867 = 'relogio'
export const note1867: Text = {
  en: 'He asked me to tell you that he expects you at five. Bring the chair closer, he will not raise his voice. And please do not read him the label. Night guard',
  'pt-BR': 'Ele pediu para avisar que espera a sua visita às cinco. Chegue a cadeira para perto, que ele não levanta a voz. E, por favor, não leia a etiqueta para ele. Guarda da noite',
}
/** A gentleman's study around one small aquarium: a chair drawn up to it, somebody taking notes, a hat on the glass. */
export const room1867: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(1, h / 150)
  const cw = Math.min(w * 0.46, 104 * u)
  const x = w * 0.42 - cw / 2
  const ty = f - 44 * u
  const th = 36 * u
  const wood = '#7a2e1f'
  const brass = '#d8a648'
  const wide = w > 170
  const paperW = many(Math.floor(w / 22), (i) => many(3, (k) => P(`M${(i * 22 + 14 + (k % 2) * 11).toFixed(1)} ${(16 + k * 21) * u}q5 5 0 11q-5 -6 0 -11z`, '#cba873')))
  return box(w, h, '#d8b987', '#8f4a2e', { dado: '#8a3a26' }) + paperW
    + (wide ? R(w - 58 * u, 16 * u, 44 * u, f - 32 * u, dk(wood, 0.25)) + many(4, (i) => R(w - 55 * u, (20 + i * 23) * u, 38 * u, 20 * u, '#3f1710') + books(w - 54 * u, (40 + i * 23) * u, 36 * u, 17 * u, i * 3)) : '')
    // an oval frame, as for an ancestor
    + (w > 110 ? E(w * 0.16, 36 * u, 13 * u, 17 * u, brass) + E(w * 0.16, 36 * u, 9.5 * u, 13 * u, '#8ed6cf') + flatSlug(w * 0.16, 36 * u, 17 * u, 60, 0.4) : '')
    + clock(w * 0.76 - (wide ? 34 * u : 0), 26 * u, 8 * u) + lamp(w * 0.42, h, { len: 8, c: '#2f7f6b', r: 11 }) + shade(x + cw / 2, f, cw * 0.55)
    // the cabinet from the vault
    + R(x - 4, ty, cw + 8, 5 * u, lt(wood, 0.1), 1) + R(x, ty + 5 * u, cw, f - ty - 9 * u, wood) + R(x + 3, f - 4 * u, 5, 4 * u, dk(wood, 0.4)) + R(x + cw - 8, f - 4 * u, 5, 4 * u, dk(wood, 0.4))
    + many(2, (r) => many(4, (i) => R(x + 3 + (i * (cw - 4)) / 4, ty + (8 + r * 14) * u, (cw - 4) / 4 - 2, 11.5 * u, lt(wood, 0.13), 1) + C(x + 3 + ((i + 0.5) * (cw - 4)) / 4 - 1, ty + (14 + r * 14) * u, 1.7 * u, brass)))
    // the aquarium
    + glow(x + cw / 2, ty - th / 2, th * 1.25, '#bff3ea') + R(x + 8, ty - th, cw - 16, th, '#74cbc6', 1) + R(x + 8, ty - th, cw - 16, 4 * u, '#e6f7ee') + P(`M${x + 12} ${ty}q${cw * 0.06} ${-th * 0.75} ${cw * 0.36} ${-th * 0.7}q${cw * 0.3} ${-th * 0.05} ${cw - 24 - cw * 0.36} ${th * 0.7}z`, '#f0dab4') + S(`M${x + cw - 14} ${ty - 1}q-4 ${-th * 0.3} 0 ${-th * 0.6}`, '#2f9d63', 2.500)
    + g0(at(x + cw * 0.47, ty - th * 0.42, `<g class="a-x" style="--x:7px;--t:14s">${flatSlug(0, 0, Math.min(34 * u, cw * 0.34), 0, 0.5)}</g>`))
    + many(3, (i) => at(x + cw - 12, ty - 6, C(0, 0, 1.3, '#fff', 'opacity=".8"'), 'a-rise', `--y:${(-th * 0.7).toFixed(0)}px;--t:${3 + i}s;--l:-${i * 1.3}s`))
    + S(`M${x + 8} ${ty - th - 1}h${cw - 16}M${x + 8} ${ty - th}v${th}M${x + cw - 8} ${ty - th}v${th}`, '#fffdf2', 1.600, 'opacity=".9"')
    // his hat, on the corner of the glass
    + `<g class="ht" style="--hy:-3px;--hr:-5deg">${E(x + 17 * u, ty - th - 1, 11 * u, 2.6 * u, '#1d1512')}${R(x + 10 * u, ty - th - 15 * u, 14 * u, 14 * u, '#1d1512', 1)}${R(x + 10 * u, ty - th - 5 * u, 14 * u, 2.4 * u, '#a8322a')}</g>`
    // whoever came to listen
    + (w > 130 ? man(x + cw + 22 * u, f, { f: -1, coat: '#e9e4d6', open: '#5f7f8f', s: 2, hr: 0, hair: 'bun', sit: true, a: 62, h: 74 * u, hold: R(-3, -9, 11, 13, '#fdf6e4', 1) + S('M0 -5h5M0 -1h5', '#35506e', 1), ac: 'ht', as: '--hr:-9deg' }) : '')
}
const g0 = (s: string) => `<g>${s}</g>`

/** The cover: the portrait of the lord, in the frame such portraits have. */
export const emblem1867: Emblem = ['w', 'l', ({ w, d, l, m }) =>
  Pa('M0 0h400v600H0z', w) + X(9, (i) => Re(i * 48 - 6, 0, 20, 440, m)) + Pa('M0 440h400v160H0z', d)
  + St('M200 -6V34M150 40L200 4L250 40', d, 5) + El(208, 234, 156, 198, d) + El(200, 226, 156, 196, '#d8a648') + X(26, (i) => Co(200 + Math.sin(i * 0.2417) * 146, 226 - Math.cos(i * 0.2417) * 186, 11, i % 2 ? '#f0ca78' : '#b9832c')) + El(200, 226, 130, 168, d) + El(200, 226, 123, 161, '#79cdc7')
  + Pa('M84 268Q96 178 180 168Q290 150 318 262Q320 318 286 350Q244 388 200 387Q150 386 112 346Q88 312 84 268z', '#f3deb8') + X(5, (i) => O(286 - (i % 2) * 14, 160 - i * 17, 4 + (i % 3) * 2, l, 3))
  + G('translate(6 4)', flatSlug(200, 262, 236, 62, 0.62))
  + Pa('M128 404h144l12 14l-12 14H128l-12 -14z', '#d8a648') + St('M150 418h100', d, 6)]
