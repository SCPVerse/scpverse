// The door of SCP-507 for "The Site" (src/views/rooms/art.ts): lunch, and somebody who is only there half of the time.
// `ht` is what reacts to the visitor, as in the other rooms.
import { at, box, dk, E, man, many, mug, P, R, S, strip, T, table, type Draw } from '../../views/rooms/art'

export const room507: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.45
  const ty = f - 33
  return box(w, h, '#cfc3ea', '#8b7bb5', { dado: '#f3eee2' }) + strip(x - 24, 48, h)
    // the board on the wall
    + R(w * 0.12, 17, 34, 27, '#fffaf0', 2) + R(w * 0.12 + 5, 22, 11, 17, '#23264a', 1.5) + R(w * 0.12 + 18, 22, 11, 17, '#23264a', 1.5) + T(w * 0.12 + 10.5, 35, '1', 12, '#fffaf0') + T(w * 0.12 + 23.5, 35, '6', 12, '#fffaf0') + R(w * 0.12, 45, 34, 4, '#d2402c', 1)
    // his chair, and him, who comes and goes
    + P(`M${x - 15} ${ty + 2}q-3-26 1-32 14-4 28 0 4 6 1 32z`, '#e8743b') + S(`M${x - 9} ${ty + 6}l-3 ${f - ty - 7}M${x + 9} ${ty + 6}l3 ${f - ty - 7}`, dk('#8d98ae', 0.2), 3)
    + `<g class="a-flick">${man(x, f, { coat: '#2f8a86', s: 4, hr: 2, sit: true, a: 66, noshade: true })}</g>`
    + table(x - 40, ty, 84, '#f2ead8', h) + R(x + 14, ty - 3, 24, 3.5, '#2f63b8', 1) + E(x + 26, ty - 4, 5, 2, '#8a3d1c') + mug(x - 32, ty)
    // the things waiting to be fastened to him
    + R(x - 20, ty - 5, 13, 5, '#2b2f3f', 1) + P(`M${x - 7} ${ty - 5}l5-2v9l-5-2z`, '#ffe9a3')
    // freezer, with what he has drawn
    + (w > 130 ? R(w - 45, f - 74, 32, 74, '#dfe5ee', 2) + R(w - 42, f - 44, 3, 18, '#8d98ae', 1) + many(3, (i) => at(w - 33 + (i % 2) * 10, f - 64 + i * 13, R(0, 0, 10, 8, '#fffdf6') + S('M2 5l2-3 2 3 2-2', '#2438a8', 1), 'ht', `--hr:${i % 2 ? 6 : -7}deg`)) : '')
}

export const ink507: [string, string] = ['#cfc3ea', '#e8743b']
export const note507 = { en: 'Two weeks up? Hands off. He means it.', 'pt-BR': 'Passou de duas semanas? Não encoste. É sério.' }
export const hear507 = 'cadeira'
