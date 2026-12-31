// SCP-871 for the rest of the site: its cell at the Site, its cover and the note beside the door.
import { at, box, C, dk, E, g, K, lt, man, many, P, R, S, shade, strip, type Draw } from '../../views/rooms/art'
import { C as c, E as e, G, P as p, S as s, X, type Emblem } from '../../ui/cover-ink'

/** A layer cake seen from the side, with one slice gone. x is its middle, y the platter. */
const cake = (x: number, y: number, w: number, h: number) => {
  const f = h / 3
  return P(`M${x - w} ${y}v${-h + 3}q0-3 3-3h${w * 2 - 6}q3 0 3 3v${h - 3}z`, '#fff3e0') + P(`M${x - w} ${y}v${-h + 6}h${w * 0.3}v${h - 6}z`, '#eedcc0')
    // the cut side: three floors of sponge and what is between them
    + R(x - w * 0.12, y - h + 2.5, w * 0.92, h - 2.5, '#f0c97c') + many(2, (i) => R(x - w * 0.12, y - h + f * (i + 0.86), w * 0.92, Math.max(1.6, f * 0.22), '#c92f42')) + R(x - w * 0.12, y - h + 1.5, w * 0.92, 2.2, '#fff3e0')
    + many(5, (i) => C(x - w * 0.8 + i * w * 0.4, y - h - 1.5, w * 0.15, '#fffaf0') + C(x - w * 0.8 + i * w * 0.4, y - h - w * 0.2 - 1.5, w * 0.105, '#a5162a'))
}
/** A concrete cell: the table is bolted down, the cake is fine, and the crew sits looking at it. */
export const room871: Draw = (w, h) => {
  const f = h - 9
  const x = w * (w > 180 ? 0.47 : 0.5)
  const tw = Math.min(w * 0.46, 118)
  const ty = f - 27
  const k = Math.min(1.25, h / 165)
  const dx = w * 0.8
  const dh = Math.min(h * 0.56, 92)
  return box(w, h, '#cdc7ba', '#8f8778') + S(`M11 ${h * 0.42}H${w - 11}M${w * 0.32} 7V${h * 0.42}M${w * 0.62} ${h * 0.42}V${h - 21}`, '#aaa292', 1.2) + many(4, (i) => C(w * (0.2 + i * 0.2), h * 0.42 + (i % 2 ? 12 : -12), 1.6, '#a39b8b'))
    // the way out, which stays shut until the platter shines
    + (w > 180 ? R(dx - 21, h - 21 - dh, 42, dh, '#4d5f5e', 1) + R(dx - 17, h - 17 - dh, 34, dh - 4, '#7d9997') + R(dx - 10, h - 9 - dh, 20, 13, '#2c3534') + S(`M${dx - 3} ${h - 9 - dh}v13M${dx + 4} ${h - 9 - dh}v13`, '#7d9997', 1.6) + g('ht', S(`M${dx - 13} ${h - 20 - dh * 0.44}h9`, '#e4e8e4', 3), '--hr:14deg') + `<g transform="rotate(-3 ${dx} ${h - dh * 0.72})">${R(dx - 8, h - 13 - dh * 0.66, 17, 13, '#fdf8ec')}${S(`M${dx - 5} ${h - 9 - dh * 0.66}h11M${dx - 5} ${h - 5 - dh * 0.66}h8`, '#8f1326', 1.3)}</g>` : '')
    + strip(x - 24, 48, h) + shade(x, f, tw * 0.6)
    + g('hv', at(w * 0.1, 20, P('M0 0l17 7l-3 9l-17-7z', '#f1ebdd') + C(15, 12, 2.6, K) + C(-1, 5, 1.2, '#c22f1d')))
    // one leans over it, one has seen enough cake
    + man(x - tw * 0.62, f, { h: 62 * k, coat: '#2f8078', s: 0, hair: 'curly', sit: true, a: 84, ac: 'ht', as: '--hr:-14deg', hold: S('M0 2V-11M-2.500 -15v5M2.500 -15v5M-2.500 -10h5', '#eef1f1', 1.500) })
    + (w > 100 ? man(x + tw * 0.62, f, { f: -1, h: 62 * k, coat: '#d49a35', s: 3, hr: 4, sit: true, a: 60, hc: 'a-sway' }) : '')
    + R(x - tw / 2, ty, tw, 6, '#c0925f', 1) + R(x - tw / 2, ty + 6, tw, 2.5, dk('#c0925f', 0.35)) + many(2, (i) => R(x - tw * 0.4 + i * tw * 0.72, ty + 8, tw * 0.08, f - ty - 9, dk('#c0925f', 0.3)) + R(x - tw * 0.43 + i * tw * 0.72, f - 3, tw * 0.14, 3, '#8f979a') + C(x - tw * 0.36 + i * tw * 0.72, f - 4, 1.4, K))
    + E(x, ty - 0.5, tw * 0.27, 2.600, '#d9dee0') + C(x - tw * 0.24, ty - 1, 1.2, K) + C(x + tw * 0.24, ty - 1, 1.2, K) + g('hv', cake(x, ty - 1.500, tw * 0.19, tw * 0.25))
    + E(x - tw * 0.38, ty - 1, tw * 0.09, 1.700, '#fbf8f0') + E(x + tw * 0.38, ty - 1, tw * 0.09, 1.700, '#fbf8f0') + (w > 180 ? R(w * 0.13, f - 19, 17, 19, lt('#8f9698', 0.1), 1) + g('ht', R(w * 0.13 - 1.500, f - 22, 20, 4, '#6c7375', 1), '--hr:-16deg') : '')
}
export const ink871: [string, string] = ['#cdc7ba', '#a5162a']
export const note871 = { en: 'If you smell cake, come in hungry.', 'pt-BR': 'Se sentir cheiro de bolo, entre com fome.' }
export const hear871 = 'copo'

/** The cover: one slice leaves the cake, and in the gap there is already another cake. */
export const emblem871: Emblem = ['m', 'l', ({ w, d, l, a }) =>
  p('M0 0h400v440H0z', w) + X(9, (i) => p(`M${i * 50 - 25} 0h25v440h-25z`, 'rgba(255,240,215,.07)')) + e(206, 398, 178, 28, 'rgba(20,8,6,.35)') + e(200, 382, 182, 30, l) + e(200, 376, 160, 22, '#cdbd95')
  // the body, with its front quarter cut out
  + p('M52 190V356Q60 386 200 390Q340 386 348 356V190z', l) + p('M52 190V356Q56 372 92 380V204z', '#dfcfa8')
  + p('M200 214L118 246V384Q156 389 200 390z', '#e9b45c') + p('M200 214L292 242V383Q250 389 200 390z', '#f6cf86')
  + X(2, (i) => p(`M200 ${262 + i * 56}L118 ${292 + i * 46}v15L200 ${280 + i * 56}L292 ${304 + i * 46}v-15z`, '#b3182b')) + p('M200 214L118 246v13L200 230L292 255v-13z', l)
  + e(200, 190, 148, 44, l) + p('M200 194L112 226Q152 238 200 238Q252 238 298 224z', '#f0c27a') + p('M200 194L112 226Q104 224 98 221L188 188z', '#fffaf0')
  // the next one, already on its way
  + G('translate(204 322)', e(0, 36, 44, 9, 'rgba(60,20,8,.4)') + p('M-36 -4V30Q-34 40 0 41Q34 40 36 30V-4z', '#fffaf0') + e(0, -4, 36, 12, l) + p('M-36 12q18 9 36 9t36-9v8q-18 9-36 9t-36-9z', '#b3182b') + c(0, -16, 9, '#b3182b') + s('M2 -24q2 -10 10 -14', d, 4))
  + X(7, (i) => { const t = Math.PI * (1.02 + i * 0.16); const x = 200 + Math.cos(t) * 122; const y = 184 + Math.sin(t) * 31; return c(x, y, 19, '#fffaf0') + c(x, y - 20, 14, '#b3182b') + c(x - 5, y - 25, 3.600, '#ff9a8a') + s(`M${x + 1} ${y - 32}q3 -16 14 -24`, d, 4) })
  + s('M322 92A132 132 0 0 0 96 74', a, 13) + p('M112 38L78 88L136 94z', a)]
