// SCP-1499 away from its page: the room in the building, and the cover. In the room the box is locked and only the paper is
// out; on the cover each glass of the mask shows a different place. Nothing here has an id.
import { E as Oval, O as Ring, P as Fill, R as Box, S as Line, X, type Emblem } from '../../ui/cover-ink'
import { at, box, C, clock, dk, E, g, lt, man, many, P, paper, R, S, shade, strip, table, type Draw } from '../../views/rooms/art'

/** A pale room: a locked box on a table, an agent on a chair at each side of it, a radio and a folded newspaper. */
export const room1499: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(1, h / 196)
  const m = w * 0.5
  const tw = Math.min(w * 0.46, 128 * u)
  const ty = f - 40 * u
  const chair = (x: number, d: number) => R(x - 9 * u, f - 21 * u, 18 * u, 3.5 * u, '#5f7059') + R(x - d * 9 * u - 1.5, f - 42 * u, 3.5, 42 * u, '#4b5745') + R(x + d * 7 * u, f - 19 * u, 3, 19 * u, '#4b5745')
  const wide = w > 170
  return box(w, h, '#d5dad0', '#9da89a', { dado: '#b4c2ad', tall: 66 * u }) + strip(m - 34, 68, h, '#ffffff') + clock(w * 0.16, 34 * u + 6, 11 * u, '#fbfcf8')
    // a door that is also grey, with a small window
    + R(w * 0.78, f - 92 * u, 36 * u, 92 * u - 12, '#8b988a') + R(w * 0.78 + 3, f - 89 * u, 36 * u - 6, 89 * u - 12, '#a9b6a5') + R(w * 0.78 + 10 * u, f - 79 * u, 16 * u, 16 * u, '#eef4ee', 2)
    + shade(m, f, tw * 0.62)
    + (wide ? chair(m - tw * 0.5 - 24 * u, 1) + chair(m + tw * 0.5 + 24 * u, -1) : '')
    + man(m - tw * 0.5 - (wide ? 22 : 13) * u, f, { f: 1, coat: '#46524c', s: 2, hr: 0, hair: 'short', hat: 'cap', legs: '#2c3531', a: 20 })
    + man(m + tw * 0.5 + (wide ? 22 : 13) * u, f, { f: -1, coat: '#46524c', s: 1, hr: 1, hair: 'short', hat: 'cap', legs: '#2c3531', a: 20 })
    + table(m - tw / 2, ty, tw, '#e4e7df', h)
    // the box, with its yellow lock
    + R(m - 24 * u, ty - 27 * u, 48 * u, 27 * u, '#7f9274', 2) + R(m - 24 * u, ty - 27 * u, 48 * u, 8 * u, lt('#7f9274', 0.18), 2) + R(m - 6 * u, ty - 22 * u, 12 * u, 11 * u, '#e0b53c', 1.5) + C(m, ty - 16.500 * u, 1.7 * u, dk('#e0b53c', 0.7))
    + many(3, (i) => R(m - 20 * u + i * 4 * u, ty - 6 * u, 2.4 * u, 3 * u, dk('#7f9274', 0.55)))
    // the radio, still listening
    + R(m + tw * 0.28, ty - 13 * u, 21 * u, 13 * u, '#5d6b55', 2) + S(`M${m + tw * 0.28 + 18 * u} ${ty - 13 * u}l${6 * u} ${-17 * u}`, '#39443a', 1.6) + g('lit', C(m + tw * 0.28 + 15 * u, ty - 6 * u, 2.4 * u, '#e9e6a0')) + S(`M${m + tw * 0.28 + 3} ${ty - 9 * u}h${7 * u}m${-7 * u} ${4 * u}h${7 * u}`, '#93a889', 1.4)
    + at(m + tw * 0.28 + 24 * u, ty - 28 * u, S('M0 0q4 4 0 8M5 -3q7 7 0 14', '#93a889', 1.8), 'a-blink')
    // the drawing on the wall, in red pencil, and the newspaper
    + R(m - 27 * u, f - 101 * u, 54 * u, 22 * u, '#fdfbf2') + S(`M${m - 23 * u} ${f - 90 * u}h${9 * u}v${-4 * u}h${15 * u}v${7 * u}h${10 * u}v${-6 * u}h${11 * u}`, '#b2452b', 1.8) + many(4, (i) => R(m - 10 * u + i * 5 * u, f - 87 * u, 2 * u, 2 * u, '#5a5f58') + R(m - 10 * u + i * 5 * u, f - 97 * u, 2 * u, 2 * u, '#5a5f58'))
    + paper(m - tw * 0.46, ty - 4, 18 * u, 11 * u, -4, '#f3f1e6') + E(m, f + 1, 1, 1, '#9da89a') + P('M0 0', 'none')
}
/** wall, accent */
export const ink1499: [string, string] = ['#d5dad0', '#93a889']
export const shape1499 = 'box' as const
export const note1499 = { en: 'The box stays locked. The drawing on the wall was made by ear.', 'pt-BR': 'A caixa fica trancada. O desenho na parede foi feito de ouvido.' }
export const hear1499 = 'lampada'

/** The cover: the mask from the front. In one glass, a black tower; in the other, the window of a station. */
export const emblem1499: Emblem = ['w', 'l', ({ l }) => {
  const eye = (x: number, s: string) => Oval(x, 196, 78, 78, '#4b534a') + Oval(x, 196, 69, 69, '#d5d8cd') + Oval(x, 196, 57, 57, '#e4dfba') + s + Ring(x, 196, 57, '#2a302a', 7)
  return Box(0, 0, 400, 440, '#93a889') + X(7, (i) => Fill(`M${-20 + i * 70} 440L${-8 + i * 70} ${150 + ((i * 37) % 90)}L${12 + i * 70} ${60 + ((i * 53) % 110)}L${32 + i * 70} ${150 + ((i * 37) % 90)}L${46 + i * 70} 440z`, 'rgba(24,30,22,.2)'))
    + Fill('M46 214Q32 20 200 18Q368 20 354 214Q350 290 306 344Q282 374 258 380H142Q118 374 94 344Q50 290 46 214z', '#6d7469') + Fill('M58 206Q48 32 196 30Q342 32 334 206Q328 282 290 330Q268 358 250 366H150Q124 356 104 326Q62 274 58 206z', '#b9beb2')
    + Line('M112 62Q200 28 288 62M96 96Q200 50 304 96', '#8b9186', 6)
    // left: a tower on a sky of bone, thorns and all
    + eye(118, Fill('M104 249L108 188 100 186 112 170 116 142 120 170 131 186 124 188 130 249Q117 254 104 249z', '#171a15') + Fill('M74 232L79 200 84 186 88 200 93 241Q82 238 74 232zM146 242L151 206 155 192 159 206 163 230Q156 238 146 242z', '#5f6250'))
    // right: panes, and a round clock
    + eye(282, Fill('M243 236V190Q243 152 282 150Q321 152 321 190V236Q302 254 282 253Q262 254 243 236z', '#fdf6d8') + Line('M282 150V253M243 190H321M243 222H321M262 156V250M302 156V250', '#2f3a2f', 6) + Oval(282, 190, 17, 17, '#2f3a2f') + Oval(282, 190, 12, 12, '#fbfcf8') + Line('M282 190V182M282 190L276 195', '#2f3a2f', 3.500))
    + Fill('M158 276Q200 252 242 276L254 352H146z', '#d5d8cd') + Oval(200, 304, 21, 21, '#4b534a') + Line('M190 304H210M200 294V314', '#b9beb2', 4)
    + Fill('M132 356H268V440H132z', '#57664e') + Fill('M144 356H170V440H144z', '#8a9a7f') + X(3, (i) => Box(132, 376 + i * 22, 136, 7, '#3f4b39')) + Line('M0 440H400', l, 8)
}]
