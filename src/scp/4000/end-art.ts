// The paper theatre of /scp/4000: sheets cut out and laid one over the other, each with its short shadow under it, as in the game.
// No colour here belongs to anybody: whoever stands among the trunks is one more piece of the same paper.
const SH = '#050a07'
const n = (v: number) => Math.round(v * 10) / 10
/** One sheet: its shadow, then itself. */
const cut = (d: string, fill: string, s = 7, more = '') => `<path d="${d}" transform="translate(${n(s * 0.5)} ${s})" fill="${SH}" opacity=".32"/><path d="${d}" fill="${fill}"${more}/>`
const svg = (cls: string, box: string, body: string, fit = 'xMidYMid meet') => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${body}</svg>`
/** The same numbers every time: the drawing must not jump when the page is written again. */
const dice = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

/* ---- the fire */
const tongue = (x: number, y: number, w: number, h: number, lean: number) => `M${n(x - w * 0.5)} ${y}C${n(x - w * 0.86)} ${n(y - h * 0.38)} ${n(x - w * 0.12)} ${n(y - h * 0.48)} ${n(x + lean)} ${n(y - h)}C${n(x + lean + w * 0.1)} ${n(y - h * 0.62)} ${n(x + w * 0.88)} ${n(y - h * 0.42)} ${n(x + w * 0.5)} ${y}Z`
const FIRES: [string, number, number, number][] = [['#7f2a16', 11, 250, 440], ['#b23d1e', 10, 220, 350], ['#d9582b', 9, 190, 270], ['#f2a23a', 8, 140, 180], ['#ffdf9a', 7, 84, 98]]
export const fire = (): string => {
  const r = dice(41)
  const layers = FIRES.map(([fill, many, w, h], k) => {
    let d = ''
    for (let i = 0; i < many; i++) { const x = ((i + 0.5) / many) * 1560 - 60 + (r() - 0.5) * 60, tall = 0.5 + 0.5 * Math.sin((x / 1440) * Math.PI * 1.1 + 0.5); d += tongue(x, 480, w * (0.8 + r() * 0.5), h * (0.45 + tall * 0.5 + r() * 0.16), (r() - 0.4) * w * 0.5) }
    return `<g class="tf-f${k % 2}">${cut(d, fill, 5)}</g>`
  }).join('')
  return svg('tf-fire', '0 0 1440 480', layers, 'xMidYMax slice')
}

/* ---- what is burnt, in the order it is thrown in */
const bone = (x: number, y: number, l: number, w: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})">${cut(`M${-l / 2} ${-w / 2}a${w * 0.62} ${w * 0.62} 0 1 0 ${-w * 0.55} ${w * 0.5}a${w * 0.62} ${w * 0.62} 0 1 0 ${w * 0.55} ${w * 0.5}H${l / 2}a${w * 0.62} ${w * 0.62} 0 1 0 ${w * 0.55} ${-w * 0.5}a${w * 0.62} ${w * 0.62} 0 1 0 ${-w * 0.55} ${-w * 0.5}Z`, '#eadfc6', 5)}</g>`
const feather = (x: number, y: number, a: number, k: number) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${cut('M0 74C-20 50-24 6-2-62 22-14 24 40 4 74L6 98H-1Z', '#0b0f0c', 5)}<path d="M0 78L-1-44M-1 40l-14-12M0 24l14-12M-1 6l-12-10M0-8l10-9" fill="none" stroke="#4f7350" stroke-width="2.4"/></g>`
export const THINGS = [
  () => svg('tf-th', '0 0 200 170', `${cut(tongue(98, 124, 92, 116, 8), '#d9582b')}${cut(tongue(104, 124, 50, 66, -4), '#f2a23a', 3)}${cut('M20 118l150-14 4 28-150 14z', '#6e5637')}${cut('M34 142l146-12 2 24-146 10z', '#5a4128')}<circle cx="28" cy="133" r="9" fill="#c9b88f"/>`),
  () => svg('tf-th', '0 0 200 170', bone(74, 54, 44, 12, -28) + bone(110, 84, 78, 20, 14) + bone(100, 128, 124, 30, -8)),
  () => svg('tf-th', '0 0 200 170', `<g transform="rotate(-7 100 90)">${cut('M22 44H178V140H22Z', '#eadfc6')}<path d="M22 44L100 100 178 44" fill="#f8f1de" stroke="#c9b88f" stroke-width="3"/><path d="M22 140L82 88M178 140L118 88" stroke="#c9b88f" stroke-width="3"/><circle cx="100" cy="98" r="14" fill="#b23d1e"/></g><path d="M160 150q16-26 34-16-8 6-4 16 6-2 10 2-20 16-40-2z" fill="#f2a23a"/>`),
  () => svg('tf-th', '0 0 200 170', feather(54, 96, -24, 0.78) + feather(108, 72, 8, 0.86) + feather(160, 100, 30, 0.72)),
]

/* ---- three children cut from one folded sheet */
const child = (x: number, h: number) => { const k = h / 200, y = (v: number) => n(300 - h + v * k), q = (v: number) => n(x + v * k); return `M${q(-9)} ${y(46)}C${q(-30)} ${y(40)} ${q(-30)} ${y(0)} ${x} ${y(0)}S${q(30)} ${y(40)} ${q(9)} ${y(46)}V${y(56)}L${q(26)} ${y(62)}L${q(66)} ${y(104)}L${q(54)} ${y(118)}L${q(24)} ${y(92)}L${q(44)} ${y(158)}H${q(18)}V300H${q(4)}V${y(158)}H${q(-4)}V300H${q(-18)}V${y(158)}H${q(-44)}L${q(-24)} ${y(92)}L${q(-54)} ${y(118)}L${q(-66)} ${y(104)}L${q(-26)} ${y(62)}L${q(-9)} ${y(56)}Z` }
export const children = (): string => svg('tf-kids', '0 0 620 310', cut(child(110, 262), '#eadfc6') + cut(child(326, 206), '#eadfc6') + cut(child(506, 150), '#eadfc6') + `<path d="M190 168L262 200M390 204L460 228" stroke="#eadfc6" stroke-width="13" stroke-linecap="round"/>`)

/* ---- up out of the old bricks */
export const ladder = (): string => { let r = ''; for (let i = 0; i < 9; i++) r += `M14 ${20 + i * 56}h92v14h-92z`; return svg('tf-ladder', '0 0 120 500', cut(`M6 0h14v500H6zM100 0h14v500h-14z${r}`, '#c9b88f', 6), 'none') }
export const mouth = (cls = 'tf-ring'): string => {
  const r = dice(7), C = 600; let b = ''
  const at = (a: number, d: number) => `${n(C + Math.cos(a) * d)} ${n(C + Math.sin(a) * d)}`
  const tone = [['#8a5a41', '#7d4e38', '#96674b', '#6f4532'], ['#6b4231', '#5d3828', '#754a36', '#533122'], ['#4a2c20', '#412519', '#533326', '#38200f'], ['#2c1a12', '#26150e', '#321e15', '#20120b']]
  const R = [352, 412, 478, 548, 626]
  for (let k = 3; k >= 0; k--) { const many = 26 + k * 2, off = k * 0.37; b += `<circle cx="600" cy="600" r="${R[k + 1]}" fill="#1a0f0a"/>`; for (let i = 0; i < many; i++) { const a = ((i + off) / many) * Math.PI * 2, e = a + (Math.PI * 2) / many - 0.016, out = R[k + 1] - 5 - r() * 4; b += `<path d="M${at(a, R[k] + 3)}L${at(a, out)}A${n(out)} ${n(out)} 0 0 1 ${at(e, out)}L${at(e, R[k] + 3)}A${R[k]} ${R[k]} 0 0 0 ${at(a, R[k] + 3)}Z" fill="${tone[k][Math.floor(r() * 4)]}"/>` } }
  let trunks = '', leaves = '', far = ''
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + r() * 0.3, w = 0.05 + r() * 0.05, to = 215 + r() * 60; trunks += `M${at(a - w, 356)}L${at(a - w * 0.5, to)}L${at(a + w * 0.4, to - 8)}L${at(a + w, 356)}Z` }
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + r() * 0.1, d = 340 + r() * 16, s = 34 + r() * 20, [x, y] = at(a, d).split(' ').map(Number); leaves += `M${n(x - s)} ${y}a${n(s)} ${n(s)} 0 1 0 ${n(s * 2)} 0a${n(s)} ${n(s)} 0 1 0 ${n(-s * 2)} 0` }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + r() * 0.2, d = 318 + r() * 20, s = 38 + r() * 20, [x, y] = at(a, d).split(' ').map(Number); far += `M${n(x - s)} ${y}a${n(s)} ${n(s)} 0 1 0 ${n(s * 2)} 0a${n(s)} ${n(s)} 0 1 0 ${n(-s * 2)} 0` }
  return svg(cls, '0 0 1200 1200', `${b}<clipPath id="tf-c-${cls}"><circle cx="600" cy="600" r="354"/></clipPath><g clip-path="url(#tf-c-${cls})"><path d="M0 0H1200V1200H0Z" fill="#e6ebcd"/>${cut(far, '#b5c78e', 5)}${cut(trunks, '#6e5637', 5)}${cut(leaves, '#4f7350', 7)}</g>`)
}

/* ---- trunks behind the words */
const trunk = (x: number, w: number, H: number, r: () => number): string => {
  const a: string[] = [], b: string[] = []
  for (let y = -20; y <= H + 60; y += 160) { const s = 1 + (y / H) * 0.25; a.push(`${n(x - (w / 2) * s + (r() - 0.5) * w * 0.22)} ${y}`); b.unshift(`${n(x + (w / 2) * s + (r() - 0.5) * w * 0.22)} ${y}`) }
  let arms = ''
  for (let i = 0; i < Math.round(H / 460); i++) { const y = 80 + r() * (H - 200), s = r() < 0.5 ? -1 : 1, l = w * (1 + r() * 1.7); arms += `M${n(x + s * w * 0.3)} ${n(y)}L${n(x + s * (w * 0.4 + l))} ${n(y - l * 0.75)}l${n(-s * w * 0.07)} ${n(-w * 0.12)}L${n(x + s * w * 0.2)} ${n(y - w * 0.42)}Z` }
  return `M${a.join('L')}L${b.join('L')}Z${arms}`
}
export const trunks = (seed: number, H = 1900, tones = ['#203b2d', '#274634'], open = 0.3): string => {
  const r = dice(seed), row = (many: number, w: number, fill: string, s: number) => { let d = ''; for (let i = 0; i < many; i++) { const u = (i + 0.2 + r() * 0.6) / many; if (Math.abs(u - 0.5) < open * r()) continue; d += trunk(u * 1440, w * (0.7 + r() * 0.7), H, r) } return cut(d, fill, s) }
  return svg('tf-wood', `0 0 1440 ${H}`, row(15, 34, tones[0], 5) + row(8, 74, tones[1], 10), 'xMidYMid slice')
}
/** The edge of a sheet, with leaves cut along it. */
export const eaves = (seed: number, fill: string, back = ''): string => {
  const r = dice(seed), edge = (lift: number) => { let d = `M-40 -10V${60 + lift}`; for (let x = -40; x < 1480;) { const w = 34 + r() * 46; d += `q${n(w / 2)} ${n(26 + r() * 44)} ${n(w)} ${n((r() - 0.5) * 12)}`; x += w } return `${d}V-10Z` }
  return svg('tf-eaves', '0 0 1440 130', (back ? cut(edge(28), back, 6) : '') + cut(edge(0), fill, 6), 'xMidYMin slice')
}
/** The strip that is walked on, from one side of the words to the other. It leaves each part where the next one takes it up.
 *  Points: how far across, and how far down, in hundredths. They are where it would like to go: end-road.ts draws it,
 *  around the words. `to` is the drawing it ends in. */
export const strip = (pts: [number, number][], fill = '#6e5637', rim = '#5a4128', to = ''): string =>
  `<svg class="tf-strip" preserveAspectRatio="none" aria-hidden="true" focusable="false" data-road='${JSON.stringify(pts)}' data-tone="${fill} ${rim}"${to && ` data-to="${to}"`}></svg>`

/* ---- the ones who change: three shapes each, and one thing that stays: a striped sash, a basket */
const eyes = (x: number, y: number, g: number, s = 5) => `<circle cx="${x - g}" cy="${y}" r="${s}" fill="#131a15"/><circle cx="${x + g}" cy="${y}" r="${s}" fill="#131a15"/>`
const sash = (d: string) => `<path d="${d}" fill="none" stroke="#f8f1de" stroke-width="22"/><path d="${d}" fill="none" stroke="#131a15" stroke-width="22" stroke-dasharray="9 13"/>`
const basket = (x: number, y: number) => `<path d="M${x - 34} ${y}q34-74 68 0" fill="none" stroke="#6e5637" stroke-width="8"/>${cut(`M${x - 42} ${y}h84l-12 46h-60z`, '#c9b88f', 5)}<path d="M${x - 38} ${y + 16}h76M${x - 34} ${y + 31}h68" stroke="#6e5637" stroke-width="4"/>`
const CHANGING = [
  // tall, with the neck and the beak of a wader
  `${cut('M112 470L96 250C96 200 128 190 134 150 140 96 128 72 152 52 176 34 206 50 208 74L262 88 204 100C192 130 196 170 214 204 236 246 232 330 236 470H206V500H190V470H150V500H134V470Z', '#8fae6a')}${sash('M106 262Q160 300 228 262')}<circle cx="178" cy="72" r="5" fill="#131a15"/>`,
  // low and round, with far too many feet
  `${cut('M40 470C10 330 70 236 170 236S330 330 300 470L286 502 268 470 250 502 230 470 210 502 190 470 170 502 150 470 130 502 110 470 90 502 70 470 54 502Z', '#8fae6a')}${cut('M112 250q-10-60 18-66 26 0 20 54zM196 240q-2-60 24-60 26 6 10 66z', '#4f7350', 5)}${sash('M32 392Q170 452 306 392')}${eyes(170, 306, 34)}`,
  // a wide cap on a long gown
  `${cut('M124 220H216L252 500H88Z', '#8fae6a')}${cut('M20 214C30 112 100 70 170 70S310 112 320 214Q170 262 20 214Z', '#4f7350')}<ellipse cx="104" cy="146" rx="22" ry="15" fill="#c9b88f"/><ellipse cx="208" cy="122" rx="26" ry="16" fill="#c9b88f"/><ellipse cx="262" cy="180" rx="16" ry="11" fill="#c9b88f"/>${sash('M106 356Q170 392 236 356')}${eyes(170, 276, 24)}`,
]
const STANDING = [
  // the horns of a beetle, wider than its shoulders
  `${cut('M96 520L112 300C112 236 142 220 180 220S248 236 248 300L264 520Z', '#c9b88f')}${cut('M160 176C96 172 40 128 52 30 70 92 108 104 134 92 126 74 128 58 138 46 142 92 164 116 180 118 196 116 218 92 222 46 232 58 234 74 226 92 252 104 290 92 308 30 320 128 264 172 200 176Z', '#6e5637')}${cut('M128 200a52 44 0 1 0 104 0a52 44 0 1 0-104 0', '#6e5637')}${`<circle cx="160" cy="200" r="7" fill="#f8f1de"/><circle cx="200" cy="200" r="7" fill="#f8f1de"/>`}<path d="M180 262V516" stroke="#6e5637" stroke-width="5"/>${basket(262, 410)}`,
  // a fish, upright, in a skirt
  `${cut('M180 50C262 70 288 160 262 236 248 278 222 300 180 300S112 278 98 236C72 160 98 70 180 50Z', '#c9b88f')}${cut('M98 150L38 104 48 206 94 206ZM262 150L322 104 312 206 266 206Z', '#6e5637', 5)}${cut('M120 280H240L312 520H48Z', '#6e5637')}<path d="M140 116q40 26 80 0M128 226q14 14 28 0 14 14 28 0 14 14 28 0 10 12 22 0" fill="none" stroke="#6e5637" stroke-width="5"/>${eyes(180, 164, 46, 9)}${basket(276, 420)}`,
  // an owl that has branches where the arms go
  `${cut('M92 520C76 380 78 220 104 130L118 66 150 104H210L242 66 256 130C282 220 284 380 268 520Z', '#c9b88f')}${cut('M100 270C50 262 30 214 24 150L40 196 20 188 46 214 70 236 104 240ZM262 270C312 262 330 214 336 150L320 196 340 188 314 214 290 236 258 240Z', '#6e5637', 5)}<circle cx="148" cy="164" r="30" fill="#f8f1de"/><circle cx="212" cy="164" r="30" fill="#f8f1de"/>${eyes(180, 164, 32, 10)}<path d="M170 184h20l-10 22z" fill="#6e5637"/><path d="M130 280q12 14 25 0 12 14 25 0 12 14 25 0 12 14 25 0M130 330q12 14 25 0 12 14 25 0 12 14 25 0 12 14 25 0" fill="none" stroke="#6e5637" stroke-width="5"/>${basket(264, 420)}`,
]
const three = (cls: string, box: string, a: string[]) => svg(cls, box, a.map((g, i) => `<g class="tf-g" data-g="${i}">${g}</g>`).join(''))
export const changing = (): string => three('tf-who', '0 0 340 512', CHANGING)
export const standing = (): string => three('tf-who', '0 0 360 532', STANDING)

/* ---- the house with the tall chimney, the desk, the photograph */
export const empty = (): string => svg('tf-empty', '0 0 460 900', `${cut('M292 0C250 40 330 70 292 118 262 156 318 170 306 196H282C292 170 240 160 262 112 288 70 226 40 262 0Z', '#c9b88f', 4)}${cut('M262 196H326V640H262Z', '#6e5637')}<path d="M262 246h64M262 296h64M262 346h64M262 396h64M262 446h64M294 196v50M278 246v50M310 296v50M284 346v50M306 396v50" stroke="#5a4128" stroke-width="4"/>${cut('M60 620L230 500 400 620V876H60Z', '#f8f1de')}${cut('M20 640L230 478 440 640 420 664 230 520 40 664Z', '#2e5039')}<path d="M60 700H400M60 740H400M60 780H400M60 820H400" stroke="#d8caa6" stroke-width="3"/>${cut('M196 740H264V876H196Z', '#1c3327', 4)}<path d="M100 700h56v62h-56zM304 700h56v62h-56z" fill="#1c3327"/><path d="M128 700v62M100 731h56M332 700v62M304 731h56" stroke="#c9b88f" stroke-width="5"/><path d="M0 876H460V900H0Z" fill="#5a4128"/>`)
export const desk = (): string => svg('tf-desk', '0 0 640 330', `<g transform="rotate(-6 250 70)">${cut('M170 50H330V96H170Z', '#f8f1de', 4)}<path d="M186 66h120M186 78h88" stroke="#6e5637" stroke-width="4" stroke-dasharray="26 7"/></g>${cut('M352 72l92-24 5 14-92 24-16 0z', '#f2a23a', 4)}<path d="M341 86l16 0-5-14z" fill="#131a15"/>${cut('M30 92H610V126H30Z', '#6e5637')}${cut('M62 126H578V214H62Z', '#5a4128')}${cut('M62 214H102L94 326H74ZM538 214H578L566 326H546Z', '#6e5637')}<path d="M150 88q14-22 36-10 24-14 40 10z" fill="#3b2a1a"/><path d="M400 90q10-14 24-6 14-10 26 6z" fill="#3b2a1a"/>`)
export const sheet = (): string => svg('tf-sheet', '0 0 300 360', cut('M12 10L288 4 294 348 8 356ZM60 176H226V208H60Z', '#f8f1de', 7, ' fill-rule="evenodd"') + '<path d="M60 70h150M60 112h178M60 154h120M60 242h168M60 284h104" stroke="#c9b88f" stroke-width="13"/>')
export const photo = (): string => { const r = dice(12); let t = ''; for (let i = 0; i < 9; i++) { const x = 20 + i * 48, h = 60 + r() * 90; t += `M${x - 46} 330L${n(x)} ${n(330 - h)}L${x + 46} 330Z` } return svg('tf-photo', '0 0 440 380', `${cut('M0 0H440V380H0Z', '#f8f1de', 9)}<clipPath id="tf-ph"><path d="M22 22H418V318H22Z"/></clipPath><g clip-path="url(#tf-ph)"><path d="M0 0H440V380H0Z" fill="#cfd8b6"/>${cut(t, '#4f7350', 5)}${cut('M176 0H262L276 74 236 84 232 148 246 160 214 162 216 86 206 84 196 144 208 156 176 156 184 82 158 72Z', '#2e5039', 6)}</g>`) }

/* ---- the terrible one and the lovely one */
export const terrible = (): string => svg('tf-beast', '0 0 420 330', `${cut('M10 320L28 210 8 176 48 172 44 118 84 138 98 78 132 116 164 48 190 104 238 58 244 116 296 92 288 146 344 142 322 190 398 214 352 236 372 320 330 296 300 322 262 296 226 322 186 296 150 322 108 296 70 322 44 298Z', '#131a15')}<path d="M96 226L116 252 134 226 154 254 174 226 194 254 214 226 234 254 254 226 272 250 292 226 272 218 194 212 116 218Z" fill="#f8f1de"/><path d="M134 176l34 12-32 8zM258 176l-34 12 32 8z" fill="#f2a23a"/>${cut('M330 262q34-10 48 14 22 2 22 20-26 14-62-2z', '#eadfc6', 4)}<path d="M352 264v32M372 272v24" stroke="#b23d1e" stroke-width="6"/>`)
export const lovely = (): string => svg('tf-beast', '0 0 420 330', `${cut('M150 320C128 250 150 186 208 184 270 184 294 250 276 320Z', '#f8f1de')}${cut('M276 306C344 312 350 236 316 214 298 204 290 226 306 236 318 258 300 274 268 270Z', '#f8f1de')}${cut('M140 144C130 112 134 72 146 60L178 90H242L274 60C286 72 290 112 280 144 274 188 246 206 210 206S146 188 140 144Z', '#f8f1de')}<path d="M172 142q12-14 24 0M224 142q12-14 24 0" fill="none" stroke="#131a15" stroke-width="6" stroke-linecap="round"/><path d="M203 160h14l-7 9z" fill="#d9582b"/><path d="M210 169q-10 12-20 2M210 169q10 12 20 2" fill="none" stroke="#131a15" stroke-width="4"/>${cut('M176 202q34 18 68 0l4 14q-38 20-76 0z', '#d9582b', 3)}<circle cx="210" cy="222" r="9" fill="#f2a23a"/>`)

/* ---- his three visits */
export const haze = (): string => { const r = dice(5), row = (many: number, y: number, s: number, fill: string) => { let d = ''; for (let i = 0; i <= many; i++) { const x = (i / many) * 1440, q = s * (0.7 + r() * 0.6), h = y + (r() - 0.5) * 50; d += `M${n(x - q)} ${n(h)}a${n(q)} ${n(q)} 0 1 0 ${n(q * 2)} 0a${n(q)} ${n(q)} 0 1 0 ${n(-q * 2)} 0` } return `<g class="tf-hz">${cut(d, fill, 5)}<path d="M0 ${y}H1440V360H0Z" fill="${fill}"/></g>` }; return svg('tf-haze', '0 0 1440 300', row(9, 190, 110, '#7f9a86') + row(11, 230, 92, '#a9bba3') + row(13, 280, 74, '#dfe3cb'), 'xMidYMax slice') }
const cabbage = (x: number, y: number, q: number, k: number) => { const ruff = (s: number, m: number) => { let d = ''; for (let i = 0; i <= m; i++) { const a = (i / m) * Math.PI * 2 + k; d += `${i ? 'Q' + n(x + Math.cos(a - Math.PI / m) * s * 1.24) + ' ' + n(y + Math.sin(a - Math.PI / m) * s * 1.05) + ' ' : 'M'}${n(x + Math.cos(a) * s)} ${n(y + Math.sin(a) * s * 0.86)}` } return `${d}Z` }; return `${cut(ruff(q, 9), '#4f7350', 6)}${cut(ruff(q * 0.72, 7), '#8fae6a', 4)}${cut(ruff(q * 0.44, 6), '#c2d293', 3)}<path d="M${n(x - q * 0.3)} ${n(y + q * 0.1)}q${n(q * 0.3)} ${n(-q * 0.4)} ${n(q * 0.62)} ${n(-q * 0.12)}" fill="none" stroke="#8fae6a" stroke-width="4"/>` }
export const garden = (): string => { let c = ''; for (let i = 0; i < 13; i++) c += cabbage(i * 124 - 10, 112, 44, i); for (let i = 0; i < 10; i++) c += cabbage(i * 166 + 40, 220, 68, i + 0.4); return svg('tf-rows', '0 0 1440 300', `${cut('M0 90Q720 10 1440 90V300H0Z', '#5a4128')}${c}`, 'xMidYMax slice') }
export const leaf = (): string => svg('tf-leaf', '0 0 300 220', `${cut('M20 176C-4 120 30 70 74 74 82 24 150 0 188 34 236 16 288 62 268 112 296 156 236 204 184 184 146 220 96 216 82 186 60 198 34 194 20 176Z', '#8fae6a')}<path d="M6 206Q120 150 238 78M92 158Q88 118 76 98M138 134Q146 90 140 56M170 116Q212 128 240 122M116 148Q150 176 178 172" fill="none" stroke="#dfe8bd" stroke-width="7" stroke-linecap="round"/>`)
/** The opening in his door. */
const HARE = 'M-46 28C-52-6-34-26-22-30-40-74-34-116-18-118-2-114 0-70-4-36H4C0-70 2-114 18-118 34-116 40-74 22-30 34-26 52-6 46 28 40 54 20 62 0 62S-40 54-46 28Z'
const straw = (() => { const r = dice(9); let d = ''; for (let i = 0; i < 90; i++) { const x = 270 + r() * 660, y = 66 + r() * 190; d += `M${n(x)} ${n(y)}l${n((x - 600) * 0.06)} ${n(26 + r() * 24)}` } return d })()
export const cottage = (): string => svg('tf-house', '0 0 1200 640', `${cut('M220 240H980V640H220Z', '#f8f1de', 9)}${cut('M250 40Q600-20 950 40L1080 270Q1060 306 1024 286 990 316 950 288 904 318 862 288 816 318 772 288 726 318 684 288 640 318 600 288 556 318 514 288 470 318 428 288 384 318 340 288 296 318 256 288 214 318 176 286 140 306 120 270Z', '#c9b88f', 12)}<path d="${straw}" stroke="#a8925f" stroke-width="5" stroke-linecap="round" fill="none"/>${cut('M492 340Q600 286 708 340V640H492Z', '#6e5637', 6)}<path d="M546 322V640M600 314V640M654 322V640" stroke="#5a4128" stroke-width="5"/><path transform="translate(600 446)" d="${HARE}" fill="#f2a23a" stroke="#3b2a1a" stroke-width="8"/><circle cx="680" cy="510" r="10" fill="#eadfc6"/>${cut('M286 380H420V500H286ZM780 380H914V500H780Z', '#f2a23a', 4)}<path d="M353 380V500M286 440H420M847 380V500M780 440H914" stroke="#6e5637" stroke-width="11"/><path d="M270 372H436M764 372H930M270 508H436M764 508H930" stroke="#6e5637" stroke-width="14"/>`)
export const kitchen = (): string => svg('tf-kit', '0 0 1200 420', `<path transform="translate(330 190) scale(1.55)" d="${HARE}" fill="#8fae6a" stroke="#6e5637" stroke-width="13"/><path transform="translate(330 190) scale(1.55)" d="M-46 28C-52-6-34-26-22-30L-20 58C-34 54-44 44-46 28Z" fill="#4f7350"/>${cut('M790 210H1060V420H790Z', '#1a211c', 8)}${cut('M770 196H1080V222H770Z', '#2c352f', 5)}${cut('M828 262H1022V366H828Z', '#3b1a10', 3)}${`<path d="${tongue(880, 366, 60, 84, 6)}${tongue(930, 366, 66, 96, -8)}${tongue(976, 366, 54, 74, 8)}" fill="#d9582b"/><path d="${tongue(905, 366, 34, 52, 2)}${tongue(952, 366, 34, 48, -2)}" fill="#f2a23a"/>`}<path d="M828 296H1022M828 330H1022" stroke="#1a211c" stroke-width="7"/>${cut('M860 196C846 130 874 106 926 106S1006 130 992 196Z', '#c9b88f', 5)}<path d="M990 176q40-4 48-44" fill="none" stroke="#c9b88f" stroke-width="15"/><path d="M876 122q50-78 100 0" fill="none" stroke="#6e5637" stroke-width="10"/><path d="M1010 196V0H1050V196" fill="#1a211c"/>`)
export const table = (): string => svg('tf-table', '0 0 300 420', `${cut('M4 158H30V416H16V300H4ZM4 158q12-14 26 0z', '#8b6a44', 5)}${cut('M4 296H74V312H4ZM62 312H74V416H62Z', '#8b6a44', 5)}${cut('M296 158H270V416H284V300H296ZM296 158q-12-14-26 0z', '#8b6a44', 5)}${cut('M296 296H226V312H296ZM238 312H226V416H238Z', '#8b6a44', 5)}${cut('M138 232H162V392L200 416H100L138 392Z', '#6e5637', 5)}${cut('M44 214H256V236H44Z', '#c9b88f', 7)}<g class="tf-steam"><path d="M128 158C108 130 146 116 128 86 114 62 136 50 130 28M152 158C132 126 172 108 152 74 138 50 160 34 154 8M176 158C156 130 194 116 176 86 162 62 184 50 178 28" fill="none" stroke="#f8f1de" stroke-width="8" stroke-linecap="round"/></g>${cut('M112 168H188C188 196 176 214 150 214S112 196 112 168Z', '#f8f1de', 4)}<path d="M186 176q26-4 20 14-6 14-26 10" fill="none" stroke="#f8f1de" stroke-width="7"/><path d="M96 214H204" stroke="#f8f1de" stroke-width="7" stroke-linecap="round"/>`)
export const gust = (): string => { const r = dice(33); let l = ''; for (let i = 0; i < 26; i++) { const x = r() * 1440, y = 40 + r() * 340, s = 9 + r() * 15; l += `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(-50 + r() * 60)})" d="M0 0q${n(s)} ${n(-s)} ${n(s * 2.4)} 0q${n(-s)} ${n(s)} ${n(-s * 2.4)} 0" fill="${['#8fae6a', '#c9b88f', '#eadfc6', '#4f7350'][i % 4]}"/>` } const wave = (y: number, w: number, fill: string) => cut(`M-20 ${y}C260 ${y - 90} 420 ${y + 80} 760 ${y - 6}S1240 ${y - 96} 1460 ${y - 20}V${y - 20 + w}C1240 ${y - 96 + w * 1.6} 1100 ${y + 60} 760 ${y - 6 + w * 1.4}S260 ${y - 90 + w * 2} -20 ${y + w * 0.3}Z`, fill, 6); return svg('tf-gust', '0 0 1440 420', `<g class="tf-blow">${wave(130, 26, '#eadfc6')}${wave(220, 40, '#c9b88f')}${wave(312, 20, '#8b6a44')}${l}</g>`, 'xMidYMid slice') }
export const pack = (): string => svg('tf-pack', '0 0 420 320', `${cut('M96 96C96 44 150 26 210 26S324 44 324 96L346 300H74Z', '#4f7350', 9)}${cut('M86 96H334L320 176Q210 206 100 176Z', '#2e5039', 6)}${cut('M124 214H296V286H124Z', '#8fae6a', 5)}<path d="M160 150v52M260 150v52" stroke="#c9b88f" stroke-width="13"/><g stroke="#f8f1de" stroke-width="4.500" stroke-linecap="round" fill="none"><path d="M176 236q10-16 6-28M186 240q14-12 14-28M196 246q18-8 24-22M168 244q0-14-8-24M206 256q18-2 28-14M182 252q12 6 26 2M238 126q12-14 10-26M250 130q16-10 18-24M230 134q2-14-6-24M260 138q16-4 24-16M118 268q-4-14-14-20M126 272q0-14-6-26"/></g>`)
