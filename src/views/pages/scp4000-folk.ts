// The five of them, cut out of paper. Every colour is a variable, so the same drawing can be made of paper in the woods and
// of flame in the hearth. mv-<part> moves when the svg carries act-<part>: that is what the visitor noticed.
import type { Who } from './scp4000-words'

const v = (c: string) => `var(--${c})`
const SH = 'transform="translate(1.6 4)" fill="var(--sh)"'
/** One piece of paper: its shadow on the piece behind, itself, and the light on its cut edge. */
const cut = (d: string, c: string) => `<path d="${d}" ${SH}/><path d="${d}" fill="${v(c)}" stroke="var(--rim)" stroke-width="1"/>`
/** A strip of paper: arms, branches, tails. */
const strip = (d: string, c: string, w: number) => `<path d="${d}" transform="translate(1.6 4)" class="ln" stroke="var(--sh)" stroke-width="${w}"/><path d="${d}" class="ln" stroke="${v(c)}" stroke-width="${w}"/>`
const line = (d: string, c: string, w: number) => `<path d="${d}" class="ln" stroke="${v(c)}" stroke-width="${w}"/>`
const dot = (x: number, y: number, r: number, c: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"/>`
const disc = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`
const mv = (part: string, ox: number, oy: number, body: string, more = '') => `<g class="mv-${part}${more ? ` ${more}` : ''}" style="transform-origin:${ox}px ${oy}px">${body}</g>`
const n = (q: number) => Math.round(q * 10) / 10
/** A tier of cloth or feathers with a scalloped hem. */
const tier = (cx: number, y0: number, w0: number, y1: number, w1: number, k: number, deep = 12) => {
  const s = (w1 * 2) / k
  let d = `M${n(cx - w0)} ${y0}L${n(cx - w1)} ${y1}`
  for (let i = 0; i < k; i++) d += `q${n(s / 2)} ${deep} ${n(s)} 0`
  return `${d}L${n(cx + w0)} ${y0}z`
}
/** A pointed leaf or feather from 0,0 going up. */
const leaf = (x: number, y: number, a: number, len: number, wide: number, c: string, rib = true) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${cut(`M0 0C${-wide} ${n(-len * 0.3)} ${n(-wide * 0.8)} ${n(-len * 0.75)} 0 ${-len}C${n(wide * 0.8)} ${n(-len * 0.75)} ${wide} ${n(-len * 0.3)} 0 0z`, c)}${rib ? line(`M0 -3V${n(-len * 0.8)}`, 'rib', 1.2) : ''}</g>`
const each = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('')

// ------------------------------------------------ tall, moss skirt, twig broom
const A = () => {
  const twigs = each(11, (i) => line(`M${n(233 + i * 0.4)} 292L${n(212 + i * 5.6)} ${n(344 - Math.abs(i - 5) * 1.6)}`, i % 3 ? 'wd' : 'b2', 2.6))
  return `${mv('broom', 214, 344, each(3, (i) => line(`M${168 + i * 34} ${352 - (i % 2) * 6}q14 -16 28 -4q8 10 -4 13q-10 0 -6 -9`, 'mist', 5)), 'mist')}
  ${mv('skirt', 132, 210, cut(tier(132, 296, 78, 338, 92, 9, 13), 'g1') + cut(tier(132, 264, 64, 312, 80, 8, 13), 'g2') + cut(tier(132, 232, 48, 280, 65, 7, 13), 'g3') + cut(tier(132, 200, 24, 246, 49, 5, 13), 'g2')
    + each(16, (i) => dot(n(72 + ((i * 47) % 122)), n(256 + ((i * 31) % 74)), 1.6 + (i % 3) * 0.7, i % 2 ? 'b1' : 'g1')))
    }${mv('skirt', 90, 338, [[82, 334], [176, 326]].map(([x, y]) => cut(`M${x - 13} ${y + 9}q15 5 29 0q3 -8 -2 -11`, 'b2') + cut(disc(x, y, 9.5), 'b1') + line(`M${x - 5} ${y}a5 5 0 1 1 5 5a3 3 0 0 1 0 -6`, 'k', 1.7) + line(`M${x + 14} ${y - 2}l3 -7M${x + 11} ${y - 2}l-1 -7`, 'b2', 1.6)).join(''), 'snail')}
  ${cut('M114 152Q132 140 152 152L157 206Q132 216 108 206z', 'g1')}${line('M133 156V204', 'g3', 1.6)}${each(4, (i) => dot(133, 164 + i * 11, 2.1, 'b1'))}
  ${strip('M133 150L139 98', 'b1', 13)}${cut('M116 158Q133 140 152 156Q134 168 116 158z', 'g3')}
  ${mv('hair', 140, 60, strip('M134 58Q122 34 96 22M116 36Q112 20 118 6M106 27Q92 34 78 30', 'wd', 5) + strip('M144 54Q148 30 142 10M147 32Q158 22 160 8', 'wd', 5) + strip('M152 60Q172 44 200 40M176 47Q186 30 200 24', 'wd', 5)
    + leaf(78, 30, -80, 20, 7, 'g3') + leaf(118, 7, 10, 17, 6, 'g3') + leaf(200, 40, 82, 20, 7, 'g3') + leaf(160, 9, 20, 15, 6, 'g3')
    + cut('M142 13q-9 -9 0 -20q9 11 0 20z', 'e') + cut('M200 26q-3 -12 9 -17q3 14 -9 17z', 'e'))}
  <g transform="rotate(7 142 82)">${cut('M142 46C166 46 170 70 167 88C164 108 154 119 142 119C130 119 120 108 117 88C114 70 118 46 142 46z', 'b1')}${line('M125 84q6 5 12 0M147 84q6 5 12 0', 'k', 2.4)}${line('M142 88l-3 10h5', 'b2', 2)}${line('M136 106q6 4 12 0', 'k', 2.2)}</g>
  ${mv('broom', 150, 162, strip('M188 112L234 296', 'wd', 7) + `<g>${twigs}</g>` + cut('M226 286l16 -4l4 14l-17 4z', 'b1') + strip('M150 162Q178 160 196 148M112 164Q124 208 214 214', 'g2', 13) + cut(disc(198, 148, 8.5), 'b1') + cut(disc(214, 214, 8.5), 'b1'), 'sway')}`
}

// ------------------------------------------------ round, waistcoat, too much hat
const B = () => `${line('M124 330v14m-9 4l9 -5l9 5M176 330v14m-9 4l9 -5l9 5', 'b2', 5)}
  ${cut('M150 146C222 146 240 214 230 268C222 318 190 336 150 336C110 336 78 318 70 268C60 214 78 146 150 146z', 'g1')}
  ${each(4, (r) => each(3, (i) => cut(`M${n(72 + i * 11 + r * 2)} ${212 + r * 25}q6 15 13 0z`, r % 2 ? 'g2' : 'g3') + cut(`M${n(228 - i * 11 - r * 2)} ${212 + r * 25}q-6 15 -13 0z`, r % 2 ? 'g2' : 'g3')))}
  ${mv('vest', 150, 260, cut('M106 204Q150 230 194 204L203 292Q150 324 97 292z', 'b1') + each(6, (i) => line(`M${n(112 + i * 15.2)} ${n(212 + (2.5 - Math.abs(i - 2.5)) * 4)}L${n(106 + i * 17.6)} ${n(296 + (2.5 - Math.abs(i - 2.5)) * 5)}`, 'g2', 4.5))
    + cut('M150 219L128 214L112 204L124 238z', 'g2') + cut('M150 219L172 214L188 204L176 238z', 'g2') + [240, 258, 294].map((y) => cut(disc(150, y, 5), 'k')).join('') + line('M147 273l6 6M153 273l-6 6', 'k', 1.8) + line('M150 279q5 6 1 11', 'k', 1.4))}
  ${[122, 178].map((x) => cut(disc(x, 172, 33), 'b2') + cut(disc(x, 172, 25), 'b1') + dot(x, 172, 13, 'k') + dot(x + 4, 167, 4, 'b1')).join('')}
  ${[122, 178].map((x, i) => `<g class="lid lid-${i}" style="transform-origin:${x}px 146px">${`<path d="M${x - 26} 172a26 26 0 0 1 52 0z" fill="${v('g2')}"/><path d="M${x - 26} 171a26 26 0 0 0 52 0z" fill="${v('g2')}"/>`}${line(`M${x - 24} 178q24 18 48 0`, 'k', 2.4)}</g>`).join('')}
  ${cut('M150 176L139 190L150 208L161 190z', 'e')}
  ${mv('hat', 150, 142, cut('M116 136L98 26Q146 6 204 18L188 136z', 'k') + cut('M113 116L187 112L189 138L117 140z', 'e') + line('M104 56Q150 44 198 48', 'g1', 3) + cut('M86 138Q150 118 216 132Q222 142 214 148Q150 134 90 152Q80 146 86 138z', 'k') + leaf(178, 118, 26, 40, 9, 'g3'), 'tilt')}
  ${mv('hat', 226, 214, cut('M212 232C244 232 262 200 256 168C254 156 240 148 226 138C232 156 218 176 208 196z', 'g2') + line('M226 206q18 -8 22 -34M220 216q22 -6 32 -34', 'g1', 2.4), 'wing')}
  ${cut('M88 224C58 226 40 240 36 262C50 270 82 264 98 246z', 'g2')}${line('M46 256q22 0 38 -14', 'g1', 2.4)}<g class="offer" transform="translate(30 246)"></g>`

// ------------------------------------------------ long ears, pipe, coat with four pockets
const cabbage = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})">${cut(`M${-r} 0C${-r * 1.25} ${-r * 0.9} ${-r * 0.5} ${-r * 1.2} ${-r * 0.2} ${-r * 0.9}C${r * 0.2} ${-r * 1.4} ${r * 1.1} ${-r * 1.1} ${r} 0Q0 ${r * 0.5} ${-r} 0z`, 'g3')}${cut(`M${-r * 0.7} ${r * 0.1}C${-r * 0.9} ${-r * 0.7} ${-r * 0.1} ${-r * 0.95} 0 ${-r * 0.7}C${r * 0.4} ${-r} ${r * 0.9} ${-r * 0.5} ${r * 0.65} ${r * 0.12}Q0 ${r * 0.4} ${-r * 0.7} ${r * 0.1}z`, 'g4')}${line(`M0 ${r * 0.16}V${-r * 0.6}M0 ${-r * 0.1}l${-r * 0.36} ${-r * 0.3}M0 ${-r * 0.1}l${r * 0.36} ${-r * 0.3}`, 'b1', 1.8)}</g>`
const C = (home: boolean) => {
  const ear = (d: string, inner: string) => cut(d, 'b1') + `<path d="${inner}" fill="${v('b2')}"/>`
  return `${home ? '' : mv('bed', 150, 346, cabbage(50, 334, 27) + cabbage(256, 336, 25))}
  ${strip('M132 300L128 342M170 300L174 342', 'k', 20)}${cut('M108 338h30q4 12 -4 14h-34q0 -12 8 -14z', 'wd')}${cut('M164 338h30q8 2 8 14h-34q-8 -2 -4 -14z', 'wd')}
  ${cut('M112 182Q150 160 190 182Q202 240 212 318Q190 330 168 318L151 240L134 318Q112 330 90 318Q100 240 112 182z', 'g2')}
  ${cut('M130 178L151 262L172 178Q150 168 130 178z', 'b1')}${line('M151 200V252', 'b2', 2)}${each(4, (i) => dot(151, 206 + i * 14, 2.6, 'k'))}${cut('M126 174L151 214L140 236L112 184z', 'g1')}${cut('M176 174L151 214L162 236L190 184z', 'g1')}
  ${[[108, 268], [170, 268], [116, 222], [168, 222]].map(([x, y], i) => (home ? mv('pock', x + 12, y, cut(i < 2 ? `M${x} ${y}h26l3 17q-8 9 -16 7q-10 2 -16 -8z` : `M${x} ${y}h18l2 11q-10 8 -22 0z`, 'b1'), 'lin') : '') + cut(i < 2 ? `M${x} ${y - 3}h27v8h-27z` : `M${x} ${y - 3}h19v6h-19z`, 'g1')).join('')}
  ${mv('ears', 150, 104, `<g class="ear-l" style="transform-origin:134px 104px">${ear('M122 110C104 74 100 30 114 8C132 22 146 70 146 106z', 'M126 98C114 70 110 40 115 24C127 40 137 74 138 98z')}${home ? `<path d="M113 9C105 22 103 40 105 58Q120 62 132 50C128 30 121 15 113 9z" fill="${v('k')}"/>` : ''}</g><g class="ear-r" style="transform-origin:164px 104px">${ear('M156 106C156 70 168 44 188 38C214 34 232 58 230 88C216 84 206 72 196 72C184 76 180 94 176 112z', 'M194 46C212 48 222 64 223 78C212 74 206 66 196 66z')}</g>`)}
  ${cut('M150 88C178 88 190 108 188 130C186 154 170 170 150 170C130 170 114 154 112 130C110 108 122 88 150 88z', 'b1')}${cut('M150 136C166 136 172 148 168 158C162 168 138 168 132 158C128 148 134 136 150 136z', 'b0')}
  ${dot(133, 124, 4.2, 'k')}${dot(167, 124, 4.2, 'k')}<g fill="none" stroke="${v('wd')}" stroke-width="2.6"><circle cx="133" cy="124" r="12"/><circle cx="167" cy="124" r="12"/><path d="M145 122q5 -4 10 0M121 122l-10 -4M179 122l10 -4"/></g>
  ${cut('M143 138h14l-7 9z', 'e')}${line('M150 147v7m-8 3q8 5 16 0', 'k', 2)}${line('M126 148l-24 -5M126 153l-24 3M174 148l24 -5M174 153l24 3', 'b0', 1.5)}
  ${home ? '' : mv('pipe', 168, 158, strip('M166 158Q184 168 200 164', 'wd', 5) + cut('M194 148h18v14q-2 10 -10 10q-8 -2 -8 -12z', 'k') + line('M195 148h16', 'e', 3)) + `<g class="rings">${each(3, (i) => `<ellipse class="ring ring-${i}" cx="${204 + i * 8}" cy="${128 - i * 26}" rx="${9 + i * 4}" ry="${5 + i * 2}" fill="none" stroke="${v('mist')}" stroke-width="${4 - i * 0.7}"/>`)}</g>`}
  ${home
    ? cut('M30 262h104v9h-104z', 'wd') + strip('M42 272L36 346M122 272L126 346', 'wd', 7) + mv('cup', 62, 260, cut('M34 258q-4 -36 26 -38q30 2 26 38z', 'k') + strip('M84 246q14 -4 18 -18', 'k', 6) + line('M42 226q18 -26 36 0', 'wd', 4) + dot(60, 217, 4, 'e')) + cut('M92 246h17q0 15 -8 15q-9 0 -9 -15z', 'b1') + cut('M113 246h17q0 15 -8 15q-9 0 -9 -15z', 'b1') + mv('cup', 110, 244, line('M100 240q-6 -9 0 -17t0 -17M122 240q-6 -9 0 -17t0 -17', 'mist', 4), 'steam')
      + strip('M114 192Q92 216 104 240', 'g2', 17) + cut(disc(105, 243, 9), 'b1') + mv('pock', 190, 196, strip('M188 192Q216 224 196 262', 'g2', 17) + cut(disc(194, 266, 10), 'b1'), 'hand')
    : strip('M114 192Q86 226 92 262', 'g2', 17) + cut('M82 252l20 -2l2 13l-20 2z', 'soil') + cut(disc(94, 270, 10), 'b1') + strip('M188 192Q222 214 206 186', 'g2', 17) + cut('M194 190l16 -8l7 12l-15 8z', 'soil') + cut(disc(203, 177, 10), 'b1')}`
}

// ------------------------------------------------ small and hungry, on the far side of a fallen branch
const D = () => `${mv('tail', 196, 332, strip('M184 330C232 344 262 316 244 288C236 274 220 282 226 294C234 306 262 292 256 262C252 238 236 226 240 206', 'fur', 8) + cut(disc(240, 286, 9), 'fur') + line('M234 282q7 8 13 4', 'wd', 2))}
  ${cut('M150 226C200 226 210 300 200 326C194 344 172 348 150 348C128 348 106 344 100 326C90 300 100 226 150 226z', 'fur')}${cut('M150 252C180 254 186 300 178 324Q150 344 122 324C114 300 120 254 150 252z', 'b1')}
  ${cut(disc(106, 186, 26), 'fur')}${cut(disc(194, 186, 26), 'fur')}${cut(disc(107, 187, 15), 'b1')}${cut(disc(193, 187, 15), 'b1')}
  ${cut('M150 172C188 172 196 200 190 222C184 244 168 252 150 252C132 252 116 244 110 222C104 200 112 172 150 172z', 'fur')}${cut('M150 214C168 214 172 226 168 236Q150 252 132 236C128 226 132 214 150 214z', 'b1')}
  ${dot(130, 208, 6, 'k')}${dot(170, 208, 6, 'k')}${dot(132, 206, 2, 'b0')}${dot(172, 206, 2, 'b0')}
  ${mv('nose', 150, 222, cut('M142 216h16l-8 10z', 'e') + line('M136 226l-34 -6M136 231l-34 5M164 226l34 -6M164 231l34 5', 'k', 1.7))}${line('M150 227v5m-7 2q7 4 14 0', 'k', 1.8)}
  ${mv('cap', 150, 188, cut('M108 192Q112 148 150 146Q188 148 192 192Q150 206 108 192z', 'g2') + each(4, (i) => line(`M${n(116 + i * 4)} ${188 - i * 10}q${34 - i * 4} ${11 - i * 2} ${68 - i * 8} 0`, 'g1', 2.2)) + each(5, (i) => line(`M${120 + i * 15} 194Q${134 + i * 8} 168 ${144 + i * 3} 150`, 'g1', 1.6)) + strip('M150 148Q150 134 160 126', 'wd', 7))}
  ${strip('M112 274Q118 300 138 296M188 274Q182 300 162 296', 'fur', 12)}<g class="offer" transform="translate(150 292)"></g>`

// ------------------------------------------------ very large, feathers, a face of bone
const E = () => {
  const horn = (s: number) => `<g transform="translate(150 0) scale(${s} 1)">${strip('M24 166C74 128 122 158 112 206C104 242 60 238 62 208C64 190 86 190 86 206', 'b2', 21)}${each(9, (i) => { const a = -0.9 + i * 0.52; return line(`M${n(74 + Math.cos(a) * 27)} ${n(198 + Math.sin(a) * 27)}L${n(74 + Math.cos(a) * 46)} ${n(196 + Math.sin(a) * 46)}`, 'wd', 1.8) })}</g>`
  return `${strip('M276 326C322 318 326 262 296 236', 'g1', 13)}${leaf(296, 240, -24, 40, 13, 'g3')}${leaf(296, 240, 12, 44, 13, 'g2')}
  ${cut('M22 348Q2 348 2 326C2 250 58 178 156 178C254 178 300 250 300 326Q300 348 280 348z', 'g1')}
  ${mv('plume', 150, 330, each(3, (r) => each(9 - r, (i) => leaf(n(24 + r * 14 + i * 32), n(304 - r * 30), 180 + (i - 4 + r / 2) * -5, 38, 13, ['g2', 'g3', 'g2'][r]))), 'row')}
  ${mv('plume', 150, 200, each(17, (i) => leaf(150, 206, -150 + i * 18.7, 104 - (i % 2) * 14, 17, i % 2 ? 'g3' : 'g2')) + leaf(150, 206, 126, 112, 16, 'b0'), 'mane')}
  ${horn(1)}${horn(-1)}
  ${mv('nest', 238, 158, cut('M206 138Q238 156 272 136Q268 170 238 170Q210 168 206 138z', 'wd') + each(6, (i) => line(`M${204 + i * 6} ${140 + (i % 3) * 5}q24 14 ${50 - i * 5} -2`, i % 2 ? 'b2' : 'k', 1.8)) + cut(disc(224, 138, 8, 10), 'b0') + `<g class="bird">${cut('M226 140C224 116 246 108 258 118L270 114L262 126C262 140 246 148 226 140z', 'e')}${dot(254, 121, 2.2, 'k')}${line('M232 134q12 4 20 -5', 'k', 1.8)}</g>`)}
  ${mv('skull', 150, 200, cut('M112 158Q150 130 188 158Q194 182 180 204Q176 250 150 268Q124 250 120 204Q106 182 112 158z', 'b1') + cut('M122 176q14 -8 22 6q-4 16 -16 14q-10 -6 -6 -20z', 'k') + cut('M178 176q-14 -8 -22 6q4 16 16 14q10 -6 6 -20z', 'k') + `<g class="pup">${dot(133, 185, 3.4, 'e')}${dot(167, 185, 3.4, 'e')}</g>` + line('M150 196V232M142 238q-3 10 2 14M158 238q3 10 -2 14', 'b2', 3) + line('M132 148q18 -10 36 0', 'b2', 2.4))}
  ${cut('M56 346C50 312 72 296 98 300C124 304 130 330 126 348z', 'g3')}${cut('M174 346C170 316 186 298 212 300C238 304 250 324 244 348z', 'g3')}${[72, 91, 110, 190, 209, 228].map((x) => cut(`M${x - 6} 344q6 -14 12 0q-6 9 -12 0z`, 'b1')).join('')}
  ${mv('plume', 240, 330, strip('M222 316L252 288', 'wd', 5) + cut('M240 276l26 18l-5 7l-26 -18z', 'b1') + each(6, (i) => line(`M${n(240 + i * 4)} ${n(284 + i * 2.8)}l-6 9`, 'b1', 2)), 'comb')}`
}

const cottage = `<g class="cot">${cut('M196 196h210v152h-210z', 'b0')}${cut('M170 208Q300 92 436 208Q420 220 404 206Q300 140 200 206Q184 222 170 208z', 'b2')}${cut('M186 202Q300 104 420 202L410 176Q300 84 196 176z', 'b2')}${each(9, (i) => line(`M${206 + i * 24} ${n(186 - Math.sin((i + 1) / 10 * 3.14) * 54)}l${(i - 4) * 2} 18`, 'wd', 2))}${cut('M250 236q26 -18 52 0v112h-52z', 'g1')}<path d="M270 262q-6 -22 0 -25q5 6 5 19q3 -1 5 0q0 -13 5 -19q6 3 0 25q5 12 -8 14q-13 -2 -7 -14z" fill="${v('e')}"/>${cut('M330 238h44v40h-44z', 'g1')}<path d="M334 242h36v32h-36z" fill="${v('e')}"/>${line('M352 242v32M334 258h36', 'b0', 3)}</g>`

export const LEAF = `<g class="cab-l">${cut('M0 0C-34 -8 -40 -42 -22 -58C-12 -70 2 -62 8 -68C28 -66 40 -44 30 -26C32 -12 16 0 0 0z', 'g4')}${line('M0 -2C-2 -24 2 -40 4 -56M0 -22L-18 -38M0 -22L20 -36M2 -38L-8 -52M3 -40L18 -50', 'b1', 2)}</g>`
export const OFFER = {
  first: `${cut(disc(0, -10, 17), 'e')}${line('M-9 -10a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'b1', 2)}${line('M0 -15v10', 'b1', 2.4)}`,
  middle: `${strip('M0 6V-22', 'g3', 4)}${each(6, (i) => `<g transform="rotate(${i * 60} 0 -30)">${cut('M0 -32q-8 -10 0 -19q8 9 0 19z', 'b1')}</g>`)}${cut(disc(0, -30, 6), 'e')}`,
  last: `${cut('M-34 -22Q0 -32 34 -22Q42 -6 32 8Q0 16 -32 8Q-42 -6 -34 -22z', 'e')}${line('M-24 -7Q0 -12 24 -7', 'b1', 2)}${dot(-35, -22, 4, 'b1')}${dot(35, -22, 4, 'b1')}${dot(-33, 8, 4, 'b1')}${dot(33, 8, 4, 'b1')}`,
}
/** The branch that keeps the small one from you, and you from the path. */
export const BOUGH = `<svg class="tb-bough" viewBox="0 0 420 130" aria-hidden="true">${strip('M-10 62Q90 92 200 72Q310 50 430 78', 'k', 30)}${strip('M88 80Q100 40 70 14M190 72Q204 104 240 118M300 62Q314 28 350 12', 'k', 11)}${line('M10 62Q100 86 200 66M230 62Q320 46 410 68', 'g2', 3)}${[[70, 16, -30, 'g2'], [72, 18, 24, 'g3'], [96, 48, 62, 'g2'], [238, 116, 120, 'g3'], [214, 100, 190, 'g2'], [350, 14, 70, 'g3'], [346, 14, 8, 'g2'], [316, 40, -46, 'g3']].map(([a, b, r, c]) => leaf(a as number, b as number, r as number, 34, 11, c as string)).join('')}</svg>`

const DRAW: Record<Who, () => string> = { a: A, b: B, c: () => C(false), d: D, e: E, f: () => C(true) }
export const folk = (w: Who, o: { fire?: boolean; act?: string } = {}) => `<svg class="fk fk-${w}${o.fire ? ' is-flame' : ''}${o.act ? ` act-${o.act}` : ''}" viewBox="0 0 300 360" aria-hidden="true" focusable="false">${w === 'f' && !o.fire ? cottage : ''}<g class="fk-in">${DRAW[w]()}</g></svg>`

/** Where the finger looks, in the units of the drawing: x, y, width, height. */
export const SPOT: Record<Who, Record<string, [number, number, number, number]>> = {
  a: { hair: [70, 0, 140, 52], who: [104, 52, 76, 88], broom: [184, 120, 74, 236], skirt: [44, 206, 136, 146] },
  b: { hat: [84, 8, 138, 130], eyes: [86, 140, 128, 66], who: [198, 146, 78, 96], vest: [84, 210, 124, 112] },
  c: { ears: [98, 0, 134, 88], who: [108, 90, 84, 62], pipe: [160, 154, 90, 56], bed: [14, 286, 272, 74] },
  d: { cap: [104, 116, 92, 72], nose: [100, 206, 100, 46], who: [104, 254, 88, 94], tail: [200, 196, 76, 150] },
  e: { nest: [198, 100, 84, 74], skull: [106, 138, 88, 130], who: [48, 292, 206, 62], plume: [2, 176, 96, 114] },
  f: { ears: [98, 0, 134, 88], who: [108, 90, 84, 78], pock: [136, 206, 96, 100], cup: [24, 196, 106, 110] },
}
