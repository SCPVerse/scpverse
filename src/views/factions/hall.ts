// Y14: what stands in the corridor of the ten doors besides the doors: the umbrella everybody wants, in its glass case (/owners),
// and the cage with the papers taken from the groups (/seized). Both used to be rooms of their own. They are drawn as the doors
// are: the same height, no outline, shade made with colour, and a material one can name.
import { b, c, l, p } from './doors'

const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const wrap = (s: string) => `<svg viewBox="0 -20 470 320" aria-hidden="true" focusable="false">${s}</svg>`
/** The colours of the ten groups, in the order of the doors. */
const TEN = ['#1d0d1f', '#12b5a6', '#7a4a26', '#e07f7a', '#fbfbf8', '#565b61', '#1558b0', '#6b4020', '#ffc93f', '#a89f90']

// a museum case of brass and dark wood; the umbrella is open, so it rains under it, and ten people have left a label
const X = [40, 98, 166, 235, 304, 372, 430].map((x) => 235 + (x - 235) * 0.8)
export const ownersArt = wrap(
  b(14, 262, 442, 38, '#4a2c17') + b(14, 262, 442, 9, '#6b4020') + b(44, 278, 382, 14, '#3a210f') + b(174, 274, 122, 20, '#c8b48a') + b(182, 281, 106, 3, '#7a6a45') + b(196, 287, 78, 3, '#7a6a45')
  + b(26, -4, 418, 268, '#c9973f') + b(26, -4, 418, 8, '#e6bd68') + b(38, 10, 394, 252, '#14233d') + p('M38 262V214L432 214V262Z', '#1d3355') + p('M235 10L98 262H372Z', '#ffe9a8', 'opacity="0.16"')
  // the puddle and the bucket
  + `<ellipse cx="235" cy="246" rx="150" ry="11" fill="#3d6fa3"/><ellipse cx="235" cy="244" rx="104" ry="6" fill="#6fa3cf"/>`
  + many(23, (i) => l(`M${104 + ((i * 47) % 262)} ${152 + ((i * 31) % 62)}v${12 + (i % 3) * 6}`, '#8fc0e4', 3, `class="ft-r" style="--d:${((i * 0.29) % 1).toFixed(2)}s"`))
  // shaft, hook and the red cloth in eight panels
  + b(231, 60, 8, 160, '#6b3820') + l('M235 218Q235 240 252 240T266 224', '#8a4a2c', 9) + `<g class="ft-m">`
  + p(`M${X[0]} 138Q92 34 235 30Q378 34 ${X[6]} 138${X.slice(0, 6).reverse().map((x, i) => `Q${(X[6 - i] + x) / 2} 118 ${x} 138`).join('')}Z`, '#d3202c')
  + p(`M235 30Q134 60 ${X[1]} 138Q${(X[0] + X[1]) / 2} 118 ${X[0]} 138Q92 34 235 30Z`, '#a01722') + p(`M235 30Q178 70 ${X[2]} 138Q${(X[2] + X[3]) / 2} 118 ${X[3]} 138Z`, '#b91b27') + p(`M235 30Q292 70 ${X[4]} 138Q${(X[4] + X[5]) / 2} 118 ${X[5]} 138Q336 60 235 30Z`, '#ea4a45')
  + p('M196 40Q140 58 112 98Q148 62 208 44Z', '#f58a80', 'opacity="0.7"') + b(231, 14, 8, 18, '#c8b48a') + X.map((x) => c(x, 139, 4, '#c8b48a')).join('') + `</g>`
  // the ten labels on the rail
  + b(38, 10, 394, 7, '#0b1526') + many(10, (i) => { const x = 60 + i * 39; const y = 34 + (i % 3) * 7; return x > 150 && x < 320 ? '' : l(`M${x} 16V${y}`, '#c8b48a', 2) + p(`M${x - 9} ${y + 8}L${x} ${y}L${x + 9} ${y + 8}V${y + 34}H${x - 9}Z`, TEN[i]) + c(x, y + 8, 2.4, '#14233d') + b(x - 5, y + 17, 10, 2.5, i === 4 || i === 8 || i === 9 ? '#24201d' : '#f3ecdf') + b(x - 5, y + 23, 7, 2.5, i === 4 || i === 8 || i === 9 ? '#24201d' : '#f3ecdf') })
  // the glass, its light and the lock
  + p('M58 262L168 10H204L94 262Z', '#ffffff', 'opacity="0.09"') + p('M112 262L222 10H234L124 262Z', '#ffffff', 'opacity="0.09"') + b(26, 118, 12, 26, '#8a6426') + b(432, 118, 12, 26, '#8a6426') + c(438, 131, 3.5, '#2b1a08'),
)

// a steel cage with three shelves; half of its wire door has been slid open
const paper = (x: number, y: number, w: number, h: number, f: string, inside = '', turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})">${b(0, -h, w, h, f)}${inside}</g>`
const lines = (x: number, y: number, w: number, n: number, f: string) => many(n, (i) => b(x, y + i * 7, i === n - 1 ? w * 0.6 : w, 3, f))
const box = (x: number, y: number, w: number, h: number, f: string, dark: string, n: string) => b(x, y - h, w, h, f) + b(x, y - h, w, 9, dark) + b(x + w * 0.5, y - h + 9, w * 0.5, h - 9, dark, 'opacity="0.25"') + b(x + w / 2 - 15, y - h * 0.62, 30, 20, '#fffaf0') + `<text x="${x + w / 2}" y="${y - h * 0.62 + 15}" text-anchor="middle" font-family="'Sofia Sans Extra Condensed',sans-serif" font-weight="800" font-size="17" fill="#c2281a">${n}</text>`
const S = [86, 172, 258]
export const seizedArt = wrap(
  b(14, -6, 442, 306, '#596267') + b(14, -6, 442, 8, '#7c878c') + b(26, 6, 418, 272, '#20282b') + p('M26 6H444L380 278H90Z', '#ffe9a8', 'opacity="0.07"') + b(26, 278, 418, 22, '#454d51') + many(11, (i) => p(`M${26 + i * 40} 300L${44 + i * 40} 278H${62 + i * 40}L${44 + i * 40} 300Z`, '#f2c230'))
  // top shelf: the catalogue, the shelter's poster, the form of the Coalition
  + paper(52, S[0], 52, 66, '#0e2b23', b(6, -60, 40, 54, 'none', 'stroke="#d9c27e" stroke-width="2"') + `<rect x="13" y="-42" width="26" height="13" rx="6.5" fill="#e9dfc6"/>` + p('M26 -42H32.5A6.5 6.500 0 0 1 32.500 -29H26Z', '#8f1322'))
  + paper(118, S[0], 58, 70, '#fffbe9', b(0, -70, 58, 40, '#8fd0f0') + c(18, -50, 9, '#f0502e') + c(40, -50, 9, '#f0502e') + c(29, -49, 12, '#fff') + c(29, -47, 4, '#d8262c') + lines(8, -23, 42, 3, '#2f6b3a'), -2)
  + paper(192, S[0], 50, 64, '#1558b0', b(0, -64, 50, 12, '#fff') + many(4, (i) => p(`M${i * 14} -52L${8 + i * 14} -64H${14 + i * 14}L${6 + i * 14} -52Z`, '#ff7a1a')) + lines(8, -42, 34, 5, '#dfe8f2')) + box(262, S[0], 78, 54, '#b98a55', '#95693a', '3') + box(350, S[0] - 0, 78, 60, '#a9713c', '#85552a', '4')
  // middle shelf: the living head, the proposal, the manual
  + box(40, S[1], 84, 56, '#a9713c', '#85552a', '5') + paper(140, S[1], 54, 70, '#7c0f22', b(4, -66, 46, 62, 'none', 'stroke="#ffcf5a" stroke-width="2.5"') + p('M27 -60L45 -14H9Z', '#ffdf8c', 'opacity="0.45"') + c(27, -34, 11, '#5b2a18') + c(27, -31, 8, '#e8b48f') + b(12, -20, 30, 6, '#c9283a'), 2)
  + paper(212, S[1], 52, 66, '#f7f7f5', b(7, -58, 38, 7, '#0b0b0b') + b(7, -48, 26, 7, '#0b0b0b') + lines(7, -34, 38, 3, '#8b8b87') + l('M8 -10L44 -16', '#c4001d', 3.5)) + paper(280, S[1], 56, 70, '#eafaff', b(0, -70, 56, 9, '#27a7d8') + p('M28 -58Q44 -56 42 -38Q42 -22 28 -16Q14 -22 14 -38Q12 -56 28 -58Z', '#27a7d8') + c(22, -44, 5, '#fff') + c(34, -44, 5, '#fff') + c(22, -44, 2, '#0c2430') + c(34, -44, 2, '#0c2430') + lines(10, -11, 36, 1, '#0c2f3d'), -1.5) + box(352, S[1], 76, 52, '#b98a55', '#95693a', '8')
  // bottom shelf: files on their edge, a typed dossier, a stamp and its pad
  + many(9, (i) => b(42 + i * 13, S[2] - 58 + (i % 3) * 5, 11, 58 - (i % 3) * 5, ['#8c5a2e', '#1f4f63', '#a8322a', '#c9973f', '#3f6d4a'][i % 5]) + b(42 + i * 13, S[2] - 40 + (i % 3) * 5, 11, 8, '#fffaf0', 'opacity="0.85"')) + paper(176, S[2], 58, 68, '#dccda6', lines(8, -60, 42, 2, '#241c0d') + many(8, (i) => c(12 + (i % 4) * 11, -36 + Math.floor(i / 4) * 12, 3.5, i < 3 ? '#a8322a' : '#8a7a55')) + lines(8, -12, 42, 1, '#241c0d'), 1.5)
  + b(252, S[2] - 8, 54, 8, '#7a1a14') + b(258, S[2] - 11, 42, 3, '#c2281a') + b(268, S[2] - 24, 24, 13, '#3a2114') + b(275, S[2] - 42, 10, 18, '#8a5a2c') + c(280, S[2] - 46, 9, '#a9713c') + box(326, S[2], 100, 58, '#a9713c', '#85552a', '9')
  + S.map((y) => b(26, y, 418, 8, '#8b979b') + b(26, y + 8, 418, 4, '#0f1517', 'opacity="0.5"')).join('')
  // the wire door, pushed to the right, with the red seal broken
  + `<g class="ft-g">${b(236, 2, 212, 280, 'none', 'stroke="#a5b0b3" stroke-width="8"')}${many(11, (i) => b(252 + i * 18, 4, 1.6, 276, '#cfd8da', 'opacity="0.55"'))}${many(15, (i) => b(238, 20 + i * 18, 208, 1.6, '#cfd8da', 'opacity="0.55"'))}${b(228, 122, 20, 40, '#7c878c')}${c(238, 142, 5, '#20282b')}${p('M212 132L250 128L252 140L214 146Z', '#c2281a')}</g>`,
)
