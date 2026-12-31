// SCP-015 for the rest of the site: its stretch of the building. The room is meant to be empty. A person rests a hand on one
// pipe, tied by a rope to whoever is outside the door.
import type { Text } from '../../ui/scp-page'
import { box, C, dk, E, g, lt, many, P, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'

const STEEL = '#7c98a2', WOOD = '#96592b', BONE = '#ecdcb7', STONE = '#96747f', ASH = '#45484f', RED = '#d8452f', INKS = '#1c2a27'
const pipe = (d: string, c: string, w: number) => S(d, INKS, w + 2.4) + S(d, dk(c, 0.18), w) + S(d, c, w * 0.72) + S(d, lt(c, 0.4), w * 0.2)
const joint = (x: number, y: number, c: string, w: number, up = false) => (up ? R(x - w * 0.66, y - 2.4, w * 1.32, 4.8, INKS, 1) + R(x - w * 0.6, y - 1.4, w * 1.2, 2.8, lt(c, 0.25), 1) : R(x - 2.4, y - w * 0.66, 4.8, w * 1.32, INKS, 1) + R(x - 1.4, y - w * 0.6, 2.8, w * 1.2, lt(c, 0.25), 1))

export const room015: Draw = (w, h) => {
  const f = h - 9
  const k = Math.max(0.6, Math.min(1.2, h / 130))
  const px = w * 0.36
  const ph = Math.min(64, h * 0.46)
  const [y1, y2, y3] = [h * 0.2, h * 0.42, h * 0.64]
  return box(w, h, '#c9d8c6', '#a9b89f', { dado: '#b3c8b6' })
    + many(w / 26, (i) => S(`M${14 + i * 26} 7V${h * (0.3 + ((i * 37) % 50) / 100)}h${i % 2 ? 18 : -14}V${f}`, i % 2 ? '#a4bcab' : '#93b0a0', 5 * k))
    + pipe(`M${w - 10} ${y1}H${w * 0.6}V${f}`, STONE, 13 * k) + joint(w * 0.8, y1, STONE, 13 * k)
    + pipe(`M11 ${y1 + 4}H${w * 0.46}V7`, STEEL, 11 * k) + joint(w * 0.22, y1 + 4, STEEL, 11 * k)
    + pipe(`M${w - 10} ${y3}H${w * 0.74}V7`, WOOD, 10 * k)
    + pipe(`M${w * 0.9} ${f}V${y2}H${w * 0.5}`, BONE, 9 * k) + C(w * 0.7, y2 - 3 * k, 5 * k, INKS) + C(w * 0.7, y2 + 3 * k, 5 * k, INKS) + C(w * 0.7, y2 - 3 * k, 3.8 * k, BONE) + C(w * 0.7, y2 + 3 * k, 3.8 * k, BONE)
    // the new one: it comes out a little farther when somebody is about to look in
    + g('ht', pipe(`M${w * 0.68} ${h + 6}V${y3 + 4}H${w * 0.5}`, ASH, 8 * k) + E(w * 0.5, y3 + 4, 2.4 * k, 4.6 * k, '#0d1a18') + R(w * 0.56, y3 + 4 - 5 * k, 4, 10 * k, RED), '--hx:-9px')
    // whoever is listening, from behind, on the rope
    + shade(px, f, 15) + S(`M11 ${f - 14}Q${px * 0.5} ${f - 2} ${px - 4} ${f - ph * 0.42}`, INKS, 4) + S(`M11 ${f - 14}Q${px * 0.5} ${f - 2} ${px - 4} ${f - ph * 0.42}`, '#fbf0d6', 2.4)
    + S(`M${px - 4} ${f}V${f - ph * 0.42}M${px + 4} ${f}V${f - ph * 0.42}`, '#b9462f', 6.4) + P(`M${px - 9} ${f - ph * 0.38}V${f - ph * 0.74}q0 -5 5 -5h8q5 0 5 5V${f - ph * 0.38}z`, '#e2674a')
    + S(`M${px + 7} ${f - ph * 0.72}L${w * 0.5 - 4} ${y2 + 2}`, '#e2674a', 5) + C(w * 0.5 - 2, y2 + 1, 3.2, '#b9784f') + S(`M${px - 8} ${f - ph * 0.72}l-3 ${ph * 0.26}`, '#e2674a', 5)
    + C(px, f - ph * 0.9, 6.4, '#5a3a2a') + P(`M${px - 7} ${f - ph * 0.9}a7 7.500 0 0 1 14 0z`, '#e3b322')
}
export const ink015: [string, string] = ['#c9d8c6', INKS]
export const shape015: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note015: Text = { en: 'If there is a pipe on this side of the door, do not touch it with a tool. Call us and keep looking at it.', 'pt-BR': 'Se tiver um cano deste lado da porta, não encoste ferramenta. Chame a gente e fique olhando para ele.' }
export const hear015 = 'metal'
