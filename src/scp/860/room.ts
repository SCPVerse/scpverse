// SCP-860 for the rest of the site: its room in the building, and its cover. An ordinary door that stands ajar, a key in
// the lock, and blue air coming out along the floor.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, many, P, paper, R, S, shade, strip, type Draw, type Shape } from '../../views/rooms/art'
import { G, O as o, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const KEY = '#1c3f9e'
const PALE = '#cfe5ea'
const SEA = '#3b7dab'
const n = (v: number) => Math.round(v * 10) / 10

export const room860: Draw = (w, h) => {
  const f = h - 9
  const dh = Math.min(h * 0.68, 104), dw = dh * 0.46
  const x = w * 0.52, y = f - dh
  const tx = w * 0.14, tw = Math.min(54, w * 0.25), ty = f - Math.min(32, h * 0.26)
  return box(w, h, '#e9ecdf', '#a9bcc2', { dado: '#c9d8da' }) + strip(w * 0.16, w * 0.24, h)
    // what the door gives onto
    + R(x - 4, y - 4, dw + 8, dh + 4, '#fbf9ef') + R(x, y, dw, dh, '#a9cfdf') + many(4, (i) => R(x + dw * (0.12 + i * 0.23), y, dw * 0.09, dh * (0.72 + (i % 2) * 0.08), i % 2 ? '#5f9dc0' : '#86b9d1'))
    + P(`M${n(x)} ${n(y + dh * 0.7)}Q${n(x + dw / 2)} ${n(y + dh * 0.58)} ${n(x + dw)} ${n(y + dh * 0.7)}V${n(f)}H${n(x)}z`, SEA) + P(`M${n(x + dw * 0.3)} ${n(f)}Q${n(x + dw * 0.62)} ${n(y + dh * 0.8)} ${n(x + dw * 0.5)} ${n(y + dh * 0.645)}H${n(x + dw * 0.57)}Q${n(x + dw * 0.8)} ${n(y + dh * 0.8)} ${n(x + dw * 0.72)} ${n(f)}z`, '#f1eee0')
    // the leaf, open towards us, and the key still in it
    + P(`M${n(x)} ${n(y)}L${n(x - dw * 0.44)} ${n(y - 5)}V${n(f + 5)}L${n(x)} ${n(f)}z`, '#1f5b8d') + P(`M${n(x - dw * 0.08)} ${n(y + dh * 0.1)}L${n(x - dw * 0.36)} ${n(y + dh * 0.08)}V${n(y + dh * 0.44)}L${n(x - dw * 0.08)} ${n(y + dh * 0.44)}zM${n(x - dw * 0.08)} ${n(y + dh * 0.62)}L${n(x - dw * 0.36)} ${n(y + dh * 0.63)}V${n(y + dh * 0.94)}L${n(x - dw * 0.08)} ${n(y + dh * 0.92)}z`, '#17497a')
    + C(x - dw * 0.37, y + dh * 0.53, 2.6, PALE) + g('ht', C(x - dw * 0.44 - 5, y + dh * 0.62, 4.4, KEY) + C(x - dw * 0.44 - 5, y + dh * 0.62, 1.6, '#e9ecdf') + R(x - dw * 0.44 - 1.5, y + dh * 0.62 - 1.2, 4, 2.4, KEY), '--hx:-2px')
    // the mist on the floor
    + many(3, (i) => at(0, 0, E(x + dw * (0.3 + i * 0.36), f + 1 + (i % 2) * 3, dw * (0.46 + i * 0.07), 4.2, i % 2 ? '#bcd9e4' : '#9cc6da', 'opacity=".72"'), 'a-bob', `--y:${i % 2 ? 1.5 : -1.5}px;--t:${3.6 + i * 0.7}s`))
    // the little wooden box it is supposed to stay in
    + shade(tx + tw / 2, f, tw * 0.52) + R(tx, ty, tw, 4.5, '#8fa9b5', 1) + R(tx + 4, ty + 4.5, 4, f - ty - 4.5, dk('#8fa9b5', 0.25)) + R(tx + tw - 8, ty + 4.5, 4, f - ty - 4.5, dk('#8fa9b5', 0.25))
    + R(tx + tw * 0.24, ty - 11, tw * 0.46, 11, '#a9713c', 1) + R(tx + tw * 0.24, ty - 11, tw * 0.46, 3, '#7c5028', 1) + C(tx + tw * 0.47, ty - 5, 1.7, '#e8dcb9') + paper(tx + tw * 0.04, ty - 34, 15, 19, -4) + S(`M${n(tx + tw + 4)} ${n(h * 0.2)}h12`, '#8fa9b5', 2)
}
export const ink860: [string, string] = ['#e9ecdf', '#0c2f5a']
export const shape860: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note860: Text = { en: 'If the key is on your desk, do not try it in anything. Ring Control and tell them where you are.', 'pt-BR': 'Se a chave aparecer na sua mesa, não teste em nada. Ligue para o Controle e diga onde você está.' }
export const hear860 = 'chave'

/** The cover: the wood from above, the trail, and the key lying across it. */
export const emblem860: Emblem = ['w', 'l', ({ w }) => {
  // a tree from above: five boughs, each one a whorl of leaves, the lit ones last
  const leaf = (l: number, a: number, r0: number, c: string) => `<path transform="rotate(${n(a)}) translate(${n(r0)} 0)" d="M0 0Q${n(l * 0.45)} ${n(-l * 0.36)} ${n(l)} 0Q${n(l * 0.45)} ${n(l * 0.36)} 0 0z" fill="${c}"/>`
  const bough = (z: number, q: number) => `<circle r="${n(z)}" fill="#1f5f92"/>` + X(9, (i) => leaf(z * 0.72, i * 40 + q * 23, z * 0.42, i % 3 ? '#4a8fb9' : '#6ba6c6')) + X(6, (i) => leaf(z * 0.6, i * 60 + q * 31 + 14, z * 0.1, i % 2 ? '#97c5d9' : '#cfe5ea'))
  const crown = (x: number, y: number, z: number, a: number) => G(`translate(${x} ${y}) rotate(${a}) scale(${z})`, G('translate(8 12)', X(5, (i) => `<circle cx="${n(Math.cos(i * 1.3) * 40)}" cy="${n(Math.sin(i * 1.3) * 36)}" r="46" fill="#17497a"/>`)) + X(5, (i) => G(`translate(${n(Math.cos(i * 1.3) * (36 + (i % 2) * 10))} ${n(Math.sin(i * 1.3) * 38)})`, bough(35 + (i % 3) * 4, i + a))) + bough(34, 7 + a))
  return r(0, 0, 400, 440, SEA) + p('M118 440Q92 360 170 300T236 160Q238 80 176 -10H244Q306 80 304 170T240 336Q184 384 196 440z', '#17497a') + p('M128 440Q102 362 180 304T246 162Q248 80 188 -10H234Q294 82 292 168T230 330Q174 380 186 440z', '#f1eee0')
    + X(4, (i) => G(`translate(${[150, 176, 214, 252][i]} ${[404, 336, 290, 226][i]}) rotate(${[18, 40, 34, 16][i]})`, `<ellipse rx="11" ry="17" fill="#3b7dab"/>`))
    + crown(48, 66, 1.05, 10) + crown(368, 60, 0.92, 40) + crown(40, 262, 1.12, 70) + crown(372, 280, 1.08, 20) + crown(108, 164, 0.62, 5) + crown(336, 412, 0.86, 55) + crown(28, 430, 0.8, 30)
    + G('translate(208 214) rotate(-52)', `<g opacity=".32" transform="translate(8 12)">${o(-96, 0, 38, '#0c2f5a', 26)}${p('M-54 -14H134V38H112V24H98V40H76V14H-54z', '#0c2f5a')}</g>` + o(-96, 0, 38, '#f4f1e4', 40) + p('M-60 -22H142V46H104V48H68V22H-60z', '#f4f1e4') + o(-96, 0, 38, KEY, 26) + p('M-62 -14H134V38H112V24H98V40H76V14H-62zM-46 -21h14v42h-14z', KEY) + s('M-18 -5H120', '#6d8fe0', 5))
    + p('M0 440h400v160H0z', w)
}]
