// SCP-035 for the rest of the site: its room in the building. The cover already exists, in data/emblems-loved.ts.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, glow, man, P, R, S, shade, type Draw } from '../../views/rooms/art'

const face = (x: number, y: number, k: number, ink = '#141f1d') => at(x, y, `<g transform="scale(${k.toFixed(3)})">${P('M0 -112C56 -112 88 -76 86 -18C84 44 46 110 0 116C-46 110 -84 44 -86 -18C-88 -76 -56 -112 0 -112z', '#fbfaf5')}${P('M0 -112C56 -112 88 -76 86 -18C84 44 46 110 0 116C22 70 30 -40 0 -112z', '#cfd3cf')}${P('M-62 -8Q-38 -56 -13 -12Q-38 -30 -62 -8zM62 -8Q38 -56 13 -12Q38 -30 62 -8zM-54 30Q0 58 54 30Q46 86 0 88Q-46 86 -54 30z', ink)}${P('M-44 -14q5 40 1 84q-3 20 -8 0q-2 -44 1 -84zM38 -14q5 56 0 112q-4 22 -9 0q1 -56 2 -112z', ink)}</g>`)
const rot = (x: number, y: number, k: number) => at(x, y, `<g transform="scale(${k.toFixed(3)})">${P('M-46 -20Q-30 -44 -4 -34Q22 -50 44 -24Q58 0 38 14Q42 44 30 86Q24 98 20 84Q22 44 12 26Q0 34 -8 24Q-10 60 -18 74Q-25 80 -27 66Q-24 36 -32 18Q-58 10 -46 -20z', '#7b8984')}${P('M-34 -14Q-22 -32 -2 -24Q20 -36 34 -18Q44 -2 28 6Q30 34 25 58Q18 34 10 14Q-4 22 -14 12Q-16 34 -21 44Q-22 18 -27 8Q-42 2 -34 -14z', '#2b3a37')}</g>`)

/** A lead cell, a glass case, its picture on the wall wearing the same smile, and somebody on the wrong side of the line. */
export const room035: Draw = (w, h) => {
  const f = h - 9
  const k = Math.min(1.1, h / 150)
  const x = w * 0.42
  const [cw, ch] = [54 * k, 58 * k]
  const top = f - 32 * k - ch
  return box(w, h, '#bcc6c2', '#8f9b97', { dado: '#a7b3af' }) + S(`M${w * 0.24} 4V${f}M${w * 0.62} 4V${f}M${w * 0.86} 4V${f}M4 ${h * 0.4}H${w - 4}`, '#8b9895', 1.4) + rot(w * 0.12, h * 0.3, 0.24 * k) + rot(w * 0.74, h * 0.2, 0.3 * k)
    + at(w * 0.24 - 9 * k, h * 0.36, R(-9 * k, -11 * k, 18 * k, 22 * k, '#ffffff') + R(-7.4 * k, -9.4 * k, 14.8 * k, 16 * k, '#7b8987')) + face(w * 0.24 - 9 * k, h * 0.36 - 1.4 * k, 0.062 * k)
    + glow(x, top + ch * 0.5, 44 * k, '#fff6d2')
    // the case
    + shade(x, f, 34 * k) + P(`M${x - 25 * k} ${f - 32 * k}h${50 * k}l${3 * k} ${32 * k}h${-56 * k}z`, '#77847f') + P(`M${x + 12 * k} ${f - 32 * k}h${13 * k}l${3 * k} ${32 * k}h${-13 * k}z`, '#5f6c68')
    + R(x - cw / 2, top, cw, ch, '#cfe2da') + g('hv', face(x, top + ch * 0.48, 0.2 * k)) + P(`M${x - cw / 2 + 5} ${top + 5}h6l-7 ${ch * 0.5}v-14z`, '#ffffff', '', 0, 'opacity=".5"')
    + R(x - cw / 2 - 2, top - 3, cw + 4, 4, '#6d7a78') + R(x - cw / 2 - 2, top, 3, ch, '#7d8a88') + R(x + cw / 2 - 1, top, 3, ch, '#7d8a88') + R(x - cw / 2 - 4, f - 37 * k, cw + 8, 8 * k, '#82908c') + [-1, 0, 1].map((i) => R(x + i * 16 * k - 1.6, f - 41 * k, 3.2, 9 * k, '#b98a2f', 1) + C(x + i * 16 * k, f - 33 * k, 1.8, dk('#6d7a78', 0.4))).join('')
    // the line, and whoever crossed it
    + R(w * 0.8, f + 1, 5, 7, '#e9b71c') + E(w * 0.72, f + 4, 3.4, 1.2, '#5d6764') + E(w * 0.76, f + 6, 3.4, 1.2, '#5d6764')
    + man(w * 0.66, f, { f: -1, coat: '#7d1f3b', legs: '#2f4346', s: 1, a: 58, ac: 'a-nod' })
}
/** wall, accent */
export const ink035: [string, string] = ['#bcc6c2', '#7d1f3b']
export const shape035 = 'box' as const
/** Taped beside the door, in the corridor. */
export const note035: Text = { en: 'Before you go in, tell the guard out loud what you came to do. On your way out, tell them again.', 'pt-BR': 'Antes de entrar, diga ao guarda em voz alta o que você veio fazer. Na saída, diga de novo.' }
export const hear035 = 'ventilacao'
