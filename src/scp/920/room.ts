// SCP-920 for the rest of the site: his stretch of corridor in the building. A door that says Hall 4, and open country.
import type { Text } from '../../ui/scp-page'
import { at, box, C, E, g, many, P, R, S, shade, strip, T, type Draw, type Shape } from '../../views/rooms/art'

export const room920: Draw = (w, h, L) => {
  const f = h - 9
  const u = Math.max(0.5, Math.min(1.05, h / 135))
  const dx = w * 0.6
  const dw = Math.min(58, w * 0.24)
  const top = f - 84 * u
  return box(w, h, '#f7ecd2', '#cfae84', { dado: '#eeb285' }) + strip(w * 0.16, w * 0.24, h, '#fffbe6')
    // behind the door, a hill, a sun and a road
    + R(dx - 5, top - 5, dw + 10, f - top + 5, '#7d4f3a') + R(dx, top, dw, f - top, '#ffd4a6') + C(dx + dw * 0.68, top + 22 * u, 8 * u, '#fff4d2')
    + P(`M${dx} ${f - 26 * u}Q${dx + dw * 0.4} ${f - 44 * u} ${dx + dw} ${f - 22 * u}V${f}H${dx}z`, '#f1ae84') + P(`M${dx + dw * 0.3} ${f}Q${dx + dw * 0.8} ${f - 14 * u} ${dx + dw * 0.45} ${f - 32 * u}Q${dx + dw * 0.95} ${f - 14 * u} ${dx + dw * 0.72} ${f}z`, '#fff4d2')
    + P(`M${dx} ${top}l${-20 * u} ${7 * u}V${f + 4}L${dx} ${f}z`, '#6886a3') + C(dx - 15 * u, f - 38 * u, 1.8, '#fffdf7')
    + R(dx + dw / 2 - 27, top - 24, 54, 16, '#fffdf7', 2) + T(dx + dw / 2, top - 12, L === 'en' ? 'HALL 4' : 'ALA 4', 12, '#2a2036')
    // he has just come from there, and is going there
    + shade(w * 0.32, f, 14 * u)
    + g('ht', at(w * 0.32, f, `<g transform="scale(${u.toFixed(3)})">${S('M-4 -28L-9 -3M4 -28L10 -3', '#4a6b94', 8)}${R(-15, -4, 11, 5, '#2f2c31', 2)}${R(6, -4, 11, 5, '#2f2c31', 2)}${P('M-12 -26Q-15 -58 0 -60Q15 -58 12 -26z', '#4f9b37')}${S('M10 -52L18 -36', '#3a7827', 6)}${E(0, -58, 11, 5, '#3a7827')}${C(1, -69, 9.5, '#dba77d')}${P('M-9 -68Q-10 -81 2 -80Q12 -79 10.500 -70Q4 -75 -4 -73z', '#2b2220')}${C(5, -68, 1.2, '#1d1a16')}</g>`), '--hx:9px')
    + many(4, (i) => E(w * 0.38 + i * w * 0.05, f + 4, 3.4, 1.2, '#a98659'))
}
export const ink920: [string, string] = ['#f7ecd2', '#2a2036']
export const shape920: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note920: Text = { en: 'Hall 4 is straight ahead. If he offers to come along, telephone first.', 'pt-BR': 'A Ala 4 é reto. Se ele quiser ir junto, telefone antes.' }
export const hear920 = 'passo-concreto'
