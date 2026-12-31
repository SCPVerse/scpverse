// For the rest of the site: a room with nothing in it but a fire, and the cover of the folder. No title on either.
import { P as Fill, S as Line, X, type Emblem } from '../../ui/cover-ink'
import { at, box, E, glow, many, P, R, S, shade, type Draw } from '../../views/rooms/art'
import type { Text } from '../../ui/scp-page'

/** Wall and accent of its room in the Site. */
export const ink4000: [string, string] = ['#1c3327', '#eadfc6']
/** Taped beside the door, in the corridor. */
export const note4000: Text = { en: 'Knock, greet, thank. If they ask who you are, you would rather not say.', 'pt-BR': 'Bata, cumprimente, agradeça. Se perguntarem quem você é, prefira não dizer.' }
export const hear4000 = 'fogo'
export const shape4000 = 'box' as const

const leafD = 'M0 0C-3.500 -2 -3.500 -7 0 -10C3.500 -7 3.500 -2 0 0z'
/** An empty room at night: a hearth, dry leaves on the rug, and a ladder that comes down inside the chimney. */
export const room4000: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(w / 240, h / 150)
  const c = w * 0.5
  const mw = 58 * u, mh = 58 * u
  const bw = 100 * u
  const top = f - mh - 14 * u
  const brick = many(5, (r) => many(6, (i) => R(c - bw / 2 + 1 + (i * bw) / 6 + (r % 2 ? 0 : 3 * u), f - (r + 1) * 14.4 * u, bw / 6 - (r % 2 ? 2 : 5 * u), 13 * u, ['#3d5344', '#46604d', '#354a3d'][(r * 2 + i) % 3])))
  const flame = (s: number, col: string) => P(`M${-13 * u * s} 0C${-20 * u * s} ${-13 * u * s} ${-3 * u * s} ${-18 * u * s} ${2 * u * s} ${-37 * u * s}C${5 * u * s} ${-22 * u * s} ${20 * u * s} ${-14 * u * s} ${13 * u * s} 0z`, col)
  return box(w, h, '#1c3327', '#4a3322', { dado: '#16291f' })
    + R(c - bw * 0.4, 7, bw * 0.8, top - 7, '#234131') + R(c - bw / 2, top, bw, f - top, '#22322a') + brick + R(c - bw * 0.58, top - 5 * u, bw * 1.16, 6.500 * u, '#d8caa6')
    + P(`M${c - mw / 2} ${f}V${f - mh * 0.72}Q${c} ${f - mh * 1.16} ${c + mw / 2} ${f - mh * 0.72}V${f}z`, '#0b0705')
    // the ladder ends above the fire
    + S(`M${c - 9 * u} ${f - mh * 0.86}V${f - mh * 0.44}M${c + 9 * u} ${f - mh * 0.86}V${f - mh * 0.44}M${c - 9 * u} ${f - mh * 0.74}h${18 * u}M${c - 9 * u} ${f - mh * 0.56}h${18 * u}`, '#c9b88f', 2.6 * u)
    + glow(c, f - 12 * u, 52 * u, '#f2a23a') + at(c, f - 2, flame(1, '#d9582b') + flame(0.7, '#f2a23a') + flame(0.36, '#ffe7ad'), 'a-breathe') + R(c - 19 * u, f - 5 * u, 38 * u, 4.500 * u, '#2a1a10', 2)
    + shade(c, f + 1, bw * 0.5) + E(c, h - 5, w * 0.27, 4, '#7a3320')
    + many(9, (i) => `<g transform="translate(${(c + (((i * 47) % 100) / 100 - 0.5) * w * 0.56).toFixed(1)} ${(h - 3 - (i % 3) * 3).toFixed(1)}) rotate(${(i * 71) % 360})">${P(leafD, ['#a5855a', '#c4a677', '#8a6a43'][i % 3])}</g>`)
}

/** The cover: a chimney with a wood in it, and a sign with nothing on it. */
export const emblem4000: Emblem = ['m', 'l', ({ d, l, a, w }) =>
  Fill('M0 0h400v440H0z', w) + Fill('M58 440V150Q200 10 342 150V440z', l) + Fill('M76 440V160Q200 34 324 160V440z', d)
  + Fill('M96 440V170Q200 66 304 170V440z', '#4f7350') + Fill('M150 440Q212 366 186 306Q176 268 202 238L212 238Q200 270 218 306Q248 366 252 440z', l)
  + X(6, (i) => Fill(`M${[96, 122, 140, 246, 268, 292][i]} 440L${[102, 126, 143, 249, 272, 296][i]} ${[150, 130, 116, 118, 132, 156][i]}h${[14, 10, 7, 7, 10, 12][i]}L${[118, 140, 152, 256, 288, 304][i]} 440z`, d))
  + Line('M262 420V326', d, 11) + Fill('M224 296h84v44h-84z', l) + Fill('M0 440h400v160H0z', w) + X(5, (i) => Fill(`M${60 + i * 66} ${452 - (i % 2) * 14}q-13 -14 -4 -30q17 12 4 30z`, a))]
