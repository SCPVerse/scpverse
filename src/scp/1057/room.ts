// SCP-1057 away from his page: the room in the building, and the cover. Neither one shows an animal. In the room the weeds
// lie down one after another with nothing going by; on the cover there is only the dye. Nothing here has an id.
import { E as Oval, G as Move, P as Fill, R as Box, S as Line, X, type Emblem } from '../../ui/cover-ink'
import { at, box, C, dk, E, g, man, many, P, R, S, shade, strip, type Draw } from '../../views/rooms/art'

/** The ways of the dye, seen from the side, nose to the left: 400 wide, the spine at 0. Taken from WAYS in body.ts. */
const FAT = 'M31 5L33 5L37 5L42 6L46 6L51 6L56 6L61 5L66 4L72 2L77 2L83 1L89 1L95 0L101 0L107 0L112 0L118 0L122 1L126 1L129 2M126 2L128 2L132 2L136 2L140 2L144 2L148 3L152 4L156 5L159 6L163 7L166 8L170 10L173 11L175 13L177 14L176 15L174 17L172 18L169 19L167 20L164 20L160 20L157 19L154 19L152 18L150 17L149 16L149 15L148 14L148 13M94 17L93 16L92 15L91 14L90 13L89 13L88 14L86 14L85 15L85 16L85 17L86 18L87 19L88 20L89 19L90 19L92 18L93 18L94 17'
const MID = 'M148 13L149 13L151 13L154 13L157 13L159 12L162 12L164 12L167 11L169 11L172 10L175 10L177 9L180 9L183 8L185 8L188 8L190 8L193 8L195 8L196 8M196 7L196 -2L197 1L198 12L199 15L200 7L201 -1L202 1L203 11L204 14L204 7L205 -1L206 2L207 11L208 14L209 7L210 0L211 2L212 10L212 14L213 8L214 0L215 2L216 10L217 13L218 8L219 1L220 2L220 9L221 13L222 8L223 1L224 2L225 9L226 12L227 8L227 2L228 3L229 9L230 12L231 8L232 2L233 3L234 8L235 11M235 6L237 7L238 7L240 7L241 8L242 8L244 9L245 10L247 11L248 12M148 16L145 16L140 17L135 19L130 20L126 20L122 20L118 20L114 20L110 20L107 20L104 19L101 19L98 18L96 18L94 17M85 16L62 13M62 -9L66 -9L71 -9L77 -9L83 -9L91 -9L99 -9L107 -9L116 -9L126 -9L137 -9L148 -9L159 -8L171 -8L181 -8L192 -7L203 -7L213 -6L224 -6L235 -5L245 -4L256 -4L267 -3L278 -3L290 -2L302 -1L312 -1L322 -1L330 -1L337 -1L342 -2L345 -3L349 -4L351 -6L354 -7L356 -9L359 -12L361 -14L363 -17L364 -20L366 -23L368 -26L369 -30L371 -33L373 -38L376 -43L378 -47L380 -52L381 -55L382 -58M96 14L98 13L101 12L105 10L109 8L114 7L120 5L126 4L132 3L139 2L147 1L155 0L163 -1L172 -1L181 -2L191 -2L201 -2L212 -1L223 -1L234 -1L245 0L256 0L267 0L278 0L290 0L302 1L312 1L322 1L330 2L337 4L342 5L346 7L349 9L352 12L354 14L356 16L358 18L360 20L361 22L362 24L362 25L363 27L363 28'
const THIN = 'M63 14L64 13L66 12L67 11L69 9L69 7L70 4L70 1L70 -2L70 -4L70 -6L69 -8L69 -9M69 14L70 13L72 12L73 11L75 9L75 7L76 4L76 1L76 -2L76 -4L75 -6L75 -8L75 -9M75 14L76 13L78 12L79 11L81 9L81 7L82 4L82 1L82 -2L82 -4L81 -6L81 -8L81 -9M81 14L82 13L83 12L85 11L87 9L87 7L88 4L88 1L88 -2L88 -4L87 -6L87 -8L87 -9M87 14L88 13L89 12L91 11L92 9L93 7L94 4L94 1L94 -2L94 -4L93 -6L93 -8L92 -9M59 -7L60 -11L62 -15L63 -19M59 1L60 5L62 9L66 14L68 18M68 -7L69 -11L71 -16L73 -20M68 1L69 6L72 10L76 15L79 20M77 -6L79 -11L80 -16L82 -21M77 1L79 6L81 11L85 17L89 22M86 -6L88 -11L89 -17L91 -22M86 1L88 6L91 12L94 18L99 24M95 -6L97 -11L99 -17L101 -22L105 -28M95 1L97 7L101 13L104 19L108 25M104 -6L106 -12L108 -17L112 -23L116 -28M104 1L107 7L110 14L113 20L116 27M113 -6L115 -11L116 -17L119 -23L121 -29M113 1L116 7L117 14L118 21L118 28M122 -6L124 -11L126 -17L128 -23L129 -29M122 1L125 8L128 14L133 21L139 28M132 -5L134 -11L136 -17L139 -23M132 1L134 8L136 15L138 22M141 -5L143 -11L146 -17L150 -23M141 1L143 8L146 15L147 21M150 -5L152 -11L154 -16L156 -22L158 -28M150 1L152 8L153 14L156 21M159 -5L161 -10L164 -16L166 -22M159 1L161 7L163 14L164 21M168 -5L170 -10L173 -16L177 -21M168 1L170 7L174 13L177 20M177 -4L179 -10L180 -15L183 -20M177 1L179 7L181 13L184 18M186 -4L188 -9L189 -14L191 -19M186 1L188 6L191 12L194 17M195 -4L197 -9L200 -13L203 -18M195 1L197 6L200 11L204 16M204 -4L206 -8L209 -13L212 -17M204 1L206 5L208 10L209 15M214 -4L215 -8L216 -12L218 -16M214 1L215 5L216 9L217 14M223 -3L224 -7L225 -11L227 -15M223 1L224 5L225 8L226 12M232 -3L233 -7L235 -10L237 -14M232 1L233 4L235 8L237 11M241 -3L242 -6L243 -9L244 -12M241 1L242 4L244 7L245 10M250 -3L251 -6L252 -9L254 -11M250 1L251 4L252 6L254 9M259 -3L260 -5L261 -8L261 -10M259 1L260 3L262 6L263 8M268 -2L269 -5L270 -7L270 -9M268 1L269 3L270 5L271 8M277 -2L278 -4L279 -7L280 -9M277 1L278 3L279 5L279 7M286 -2L287 -4L288 -6L288 -8M286 1L287 3L288 4L289 6M296 -2L296 -4L297 -5L298 -7M296 1L296 2L297 4L298 6M305 -2L305 -3L306 -5L306 -6M305 1L305 2L306 4L306 5M314 -2L314 -3L315 -4L314 -5M323 -1L323 -2L324 -4L325 -5M332 -1L332 -2L333 -3L333 -4M62 -9L51 -9L43 -4M43 -4L42 -6L40 -7L38 -7L36 -5L36 -2L38 0L40 0L42 -1L43 -4M62 13L60 13L56 12L51 12L46 11L41 10L36 9L32 8L28 7L25 7M152 -25L153 -30L156 -38L159 -45L162 -53L165 -60L167 -66M152 -25L153 -29L154 -35L156 -41L157 -46L159 -52L160 -56M152 -25L152 -28L153 -32L154 -36L154 -40L154 -44L154 -47M152 -25L153 -29L156 -34L159 -39L162 -44L166 -49L168 -53M152 -25L154 -27L158 -31L161 -34L165 -37L168 -41L170 -43M152 -25L155 -26L159 -27L164 -28L169 -29L174 -30L178 -31M280 -8L281 -10L283 -12L285 -14L287 -17L288 -19L289 -21M280 -8L281 -9L283 -10L285 -11L287 -12L289 -13L290 -14M280 -8L282 -8L284 -8L287 -9L290 -9L294 -9L297 -9M280 7L282 9L284 11L286 13L288 16L290 18L291 20M280 7L281 8L284 9L286 10L288 11L290 12L292 13M98 16L103 19L111 23L118 27L126 32L135 36L140 39M98 16L101 18L106 21L112 24L118 27L125 31L129 33M98 16L102 18L109 21L115 24L123 27L131 30L137 32M98 16L101 17L105 20L109 22L114 24L118 26L122 28M98 16L102 17L109 19L115 20L122 22L128 24L133 25M222 12L224 15L226 17L229 20L232 23L235 26L238 28M222 12L224 14L226 17L228 19L230 22L232 24L233 26M222 12L224 13L228 14L231 16L234 17L238 18L240 19'

/** A tiled hall, a long tank, a bucket on the walkway, and a row of weeds being pushed over by nobody. */
export const room1057: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(1, h / 196)
  const top = f - 74 * u
  const bot = f - 12 * u
  const x0 = 16
  const x1 = w - 16
  const L = x1 - x0
  const deck = x0 + L * 0.36
  const n = Math.max(6, Math.floor(L / (13 * u)))
  // the third part of the row is lying down
  const weed = (i: number) => {
    const k = (i + 0.5) / n
    const lean = 62 * Math.exp(-(((k - 0.62) / 0.16) ** 2))
    const l = (30 + ((i * 7) % 5) * 4) * u
    return at(x0 + 6 + k * (L - 12), bot - 3, `<g transform="rotate(${lean.toFixed(0)})">${P(`M-2.500 0Q-5 ${-l * 0.5} 0 ${-l}Q5 ${-l * 0.5} 2.500 0z`, i % 3 ? '#2c7640' : '#4b9440')}${P(`M0 ${-l * 0.35}q-9 -3 -10 -10q8 1 10 10zM0 ${-l * 0.5}q9 -3 10 -10q-8 1 -10 10z`, i % 3 ? '#2c7640' : '#4b9440')}</g>`, 'a-sway', `--r:${7 + (i % 3) * 2}deg;--t:2.800s;animation-delay:-${(i * 0.42).toFixed(2)}s`)
  }
  return box(w, h, '#2f6353', '#8ea297', { tall: 62 * u }) + many(Math.floor(w / 24), (i) => S(`M${i * 24 + 12} 8V${top - 4}`, '#24503f', 1.2, 'opacity=".7"')) + many(4, (i) => S(`M11 ${20 + i * 15 * u}H${w - 11}`, '#24503f', 1.2, 'opacity=".7"')) + strip(w * 0.56, w * 0.3, h)
    // the people who feed it, one of them well back from the edge
    + S(`M${x0} ${top - 32 * u}H${deck}M${x0} ${top - 18 * u}H${deck}M${x0 + 2} ${top - 32 * u}V${top - 4}M${deck - 2} ${top - 32 * u}V${top - 4}`, '#d9b32c', 2.4)
    + (w > 150 ? man(x0 + 13 * u, top - 5 * u, { f: 1, coat: '#3a6f9e', s: 0, hair: 'curly', legs: '#2f5c86', a: 30, noshade: true }) : '')
    + man(x0 + L * (w > 150 ? 0.22 : 0.12), top - 5 * u, { f: 1, coat: '#efc22f', s: 3, hr: 3, hair: 'bun', legs: '#d1a01a', a: 78, ac: 'a-nod', noshade: true })
    // the water
    + shade(w / 2, f, L * 0.42) + R(x0, top, L, bot - top, '#7cb878') + R(x0, top, L, (bot - top) * 0.34, '#a3cd82') + P(`M${x0} ${bot}L${x0 + 9} ${bot - 11 * u}H${x1 - 9}L${x1} ${bot}z`, '#cbd59b')
    // the lamp, its pool on the sand, and a patch that is brighter than the pool
    + S(`M${w * 0.62} 8V${top + 4 * u}`, '#14291f', 1.8) + g('lit', P(`M${w * 0.62 - 6} ${top + 10 * u}L${w * 0.62 - 34 * u} ${bot - 5 * u}H${w * 0.62 + 34 * u}L${w * 0.62 + 6} ${top + 10 * u}z`, '#fffbd0', '', 0, 'opacity=".34"')) + P(`M${w * 0.62 - 9 * u} ${top + 11 * u}L${w * 0.62 - 3} ${top + 2 * u}H${w * 0.62 + 3}L${w * 0.62 + 9 * u} ${top + 11 * u}z`, '#e7ece4') + E(w * 0.62, bot - 5 * u, 34 * u, 4.6 * u, '#eef0b8')
    + at(w * 0.6, bot - 5 * u, E(0, 0, 21 * u, 2.6 * u, '#fffff0'), 'a-x', `--x:${(26 * u).toFixed(0)}px;--t:6s`)
    + many(n, weed)
    // the bubbles stop where he is
    + many(5, (i) => at(x0 + L * [0.08, 0.2, 0.33, 0.86, 0.95][i], bot - 6, C(0, 0, 1.4, '#ffffff', 'opacity=".85"'), 'a-rise', `--y:${(-(bot - top) + 12).toFixed(0)}px;--t:${3 + (i % 3)}s;--l:-${(i * 0.9).toFixed(1)}s`))
    // walkway, rim, and what the tank stands on
    + R(x0 - 3, top - 5 * u, deck - x0 + 6, 6 * u, '#a3b5ad') + R(x0 - 3, top - 5 * u, deck - x0 + 6, 1.8, '#e3ece2') + R(deck, top - 5 * u, 3, 6 * u, '#d9b32c')
    + P(`M${deck - 17 * u} ${top - 18 * u}h${13 * u}l${-2 * u} ${13 * u}h${-9 * u}z`, '#c4d1ca') + P(`M${deck - 13 * u} ${top - 18 * u}q${2 * u} ${-10 * u} ${9 * u} ${-11 * u}q${-1 * u} ${7 * u} ${-4 * u} ${11 * u}z`, '#7fb0b2')
    + R(x0 - 3, bot, L + 6, f - bot, '#96a99f') + R(x0 - 3, bot, L + 6, 2.6, '#e3ece2') + R(x0 - 3, top, 3, bot - top, '#c9d6cc') + R(x1, top, 3, bot - top, '#c9d6cc') + S(`M${x0} ${top}H${x1}`, '#f2f8dc', 2) + R(w * 0.5 - 17, bot + 4 * u, 34, 5 * u, '#ffdc55') + many(3, (i) => R(w * 0.5 - 12 + i * 9, bot + 5.500 * u, 6, 1.6, dk('#ffdc55', 0.8)))
}
/** wall, accent */
export const ink1057: [string, string] = ['#2f6353', '#ffdc55']
/** An ordinary room with a tank in it: the sea of SCP-3000 has the other outline. */
export const shape1057 = 'box' as const
export const note1057 = { en: 'Yes, the tank is empty. No, you cannot put your arm in.', 'pt-BR': 'Sim, o tanque está vazio. Não, não pode pôr o braço.' }
export const hear1057 = 'agua'

/** The cover: dark water, bent weeds, and the dye. Nothing says what it is inside of. */
export const emblem1057: Emblem = ['w', 'l', ({ l }) =>
  Box(0, 0, 400, 440, '#1f1149') + X(3, (i) => Box(24 + i * 128, 22, 96, 9, '#b48cff', 4)) + X(3, (i) => Box(18 + i * 128, 12, 108, 29, 'rgba(160,110,255,.2)', 14))
  + X(9, (i) => Move(`translate(${16 + i * 46} 440) rotate(${[2, 4, 8, 26, 40, 30, 12, 5, 2][i]})`, Fill(`M-9 0Q-17 -54 0 -${92 + ((i * 5) % 4) * 12}Q17 -54 9 0z`, i % 2 ? '#35206f' : '#2a185e')))
  + Move('translate(0 232)', Line(FAT, 'rgba(255,132,28,.3)', 30) + Line(MID, 'rgba(255,132,28,.3)', 12) + Line(THIN, '#ff841c', 2.200) + Line(MID, '#ffa04a', 4.500) + Line(FAT, '#ff841c', 13) + Line(FAT, '#ffd9a8', 4))
  + X(4, (i) => Oval(40 + i * 11, 300 + i * 19, 5 - i * 0.6, 5 - i * 0.6, 'rgba(255,255,255,.35)')) + Line('M0 440H400', l, 8)]
