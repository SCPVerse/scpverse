// The pictures of the page of SCP-093, all drawn here. What the camera films is tinted; the people only it can see are grey, in every
// picture, and never have a face. Counted: 37 in the blue one, 300 in the green one, 14 in the lift.
const n1 = (v: number) => (Math.round(v * 10) / 10).toString()
const n2 = (v: number) => (Math.round(v * 100) / 100).toString()
/** The same numbers every time, so that both languages and every visit see the same crowd. */
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const GREY = ['#e4e2dd', '#d3d1cb', '#c2c0ba', '#b0aea8', '#9d9b96']

/** Somebody standing, h tall, feet at 0 0. */
const body = (h: number, w: number, skirt: boolean) => {
  const p = (x: number, y: number) => `${n1(x * h * w)} ${n1(y * h)}`
  const legs = skirt ? `L${p(0.13, -0.24)}L${p(0.06, -0.23)}L${p(0.055, 0)}L${p(-0.055, 0)}L${p(-0.06, -0.23)}L${p(-0.13, -0.24)}` : `L${p(0.095, -0.44)}L${p(0.085, 0)}L${p(0.015, 0)}L${p(0, -0.4)}L${p(-0.015, 0)}L${p(-0.085, 0)}L${p(-0.095, -0.44)}`
  return `M${p(-0.035, -0.87)}L${p(0.035, -0.87)}Q${p(0.13, -0.84)} ${p(0.145, -0.74)}L${p(0.165, -0.45)}L${p(0.125, -0.42)}L${p(0.1, -0.62)}${legs}L${p(-0.1, -0.62)}L${p(-0.125, -0.42)}L${p(-0.165, -0.45)}L${p(-0.145, -0.74)}Q${p(-0.13, -0.84)} ${p(-0.035, -0.87)}Z`
}
const person = (x: number, y: number, h: number, i: number, fill = GREY[(i * 3) % 5], turn = 0) =>
  `<g class="rv-f" transform="translate(${n1(x)} ${n1(y)})" fill="${fill}"><ellipse cy="2" rx="${n1(h * 0.13)}" ry="${n1(h * 0.022)}" fill="#000" opacity=".3"/><path d="${body(h, 0.94 + ((i * 5) % 7) / 40, i % 3 === 1)}"/><ellipse cy="${n1(-h * 0.925)}" rx="${n1(h * 0.053)}" ry="${n1(h * 0.067)}"/>${turn ? `<ellipse class="rv-face" cy="${n1(-h * 0.918)}" rx="${n1(h * 0.036)}" ry="${n1(h * 0.05)}" fill="#fbfaf6" style="--o:${n1(-h * 0.034)}px"/>` : ''}</g>`
const rows = (counts: number[], W: number, y0: number, y1: number, h0: number, h1: number, seed: number, turn = 0) => {
  const r = dice(seed)
  let k = 0
  return counts.map((c, j) => {
    const t = counts.length > 1 ? j / (counts.length - 1) : 1
    return Array.from({ length: c }, (_, i) => person(((i + 0.5 + (r() - 0.5) * 0.5) / c) * W, y0 + (y1 - y0) * t + (r() - 0.5) * 14, (h0 + (h1 - h0) * t) * (0.93 + r() * 0.13), k++, undefined, turn)).join('')
  }).join('')
}
/** One of the creatures, going left: a smooth head, a trunk that ends, and two arms of different lengths. */
const giant = (x: number, y: number, s: number, fill: string) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="${fill}" stroke-linecap="round" stroke-linejoin="round"><path d="M4 -86Q-46 -92 -92 -112Q-124 -62 -152 -8" fill="none" stroke-width="17"/><path d="M-150 -9L-178 -3M-152 -7L-172 4M-148 -6L-158 7" fill="none" stroke-width="8"/><path d="M-22 -92Q0 -116 34 -98Q92 -74 138 -26L150 0L104 3Q40 -10 -4 -46Q-28 -66 -22 -92Z" stroke="none"/><path d="M12 -78Q2 -46 -22 -30Q-40 -16 -58 -5" fill="none" stroke-width="19"/><path d="M-56 -6L-84 -1M-56 -4L-76 6M-54 -3L-62 8" fill="none" stroke-width="8"/><path d="M-6 -98L-34 -96" stroke-width="22"/><ellipse cx="-46" cy="-92" rx="21" ry="28" transform="rotate(24 -46 -92)" stroke="none"/></g>`
const svg = (w: number, h: number, inside: string, cls = '', keep = 'xMid') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${keep}YMid slice" aria-hidden="true" focusable="false">${inside}</svg>`
const both = (f: (wide: boolean) => string) => f(true) + f(false)

export const field = () => both((wide) => {
  const [W, H, y] = wide ? [1600, 820, 300] : [700, 1040, 330], r = dice(77)
  const grass = Array.from({ length: wide ? 260 : 190 }, () => { const t = r(), gx = r() * W, gy = y + 14 + t * t * (H - y), s = 8 + t * 34; return `M${n1(gx)} ${n1(gy)}l${n1((r() - 0.3) * s * 0.5)} ${n1(-s)}` }).join('')
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#7fb0ff"/><rect width="${W}" height="${y}" fill="#a9cbff"/><path d="M0 ${y}Q${W * 0.3} ${y - 16} ${W * 0.55} ${y}T${W} ${y - 6}V${H}H0Z" fill="#2f6bd0"/><path d="M0 ${y + 90}Q${W / 2} ${y + 40} ${W} ${y + 100}V${H}H0Z" fill="#2458b4"/><path d="${grass}" stroke="#123a83" stroke-width="3" fill="none" stroke-linecap="round"/>${wide ? rows([15, 13, 9], W, 392, 770, 190, 420, 5) : rows([9, 9, 8, 6, 5], W, 420, 1000, 170, 360, 5)}`, wide ? 'is-w' : 'is-n')
})

/** Seen from the first floor window: heads tipped back, and the bodies short under them. */
export const window300 = () => both((wide) => {
  const [W, H] = wide ? [1600, 900] : [700, 1120], r = dice(31)
  const counts = wide ? [48, 45, 42, 38, 35, 32, 31, 29] : [26, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 14], y0 = wide ? 290 : 280, y1 = wide ? 770 : 990
  let k = 0
  const people = counts.map((c, j) => { const t = j / (counts.length - 1), s = (wide ? 0.62 : 0.5) + t * (wide ? 0.72 : 0.62); return Array.from({ length: c }, (_, i) => { const g = GREY[(k++ * 7) % 5]; return `<g class="rv-f" transform="translate(${n1(((i + 0.5 + (r() - 0.5) * 0.6) / c) * W)} ${n1(y0 + (y1 - y0) * t + (r() - 0.5) * 26)}) scale(${n2(s)})" fill="${g}"><path d="M-17 4C-16 -9 16 -9 17 4L10 40H-10Z" opacity=".82"/><ellipse cy="-9" rx="10" ry="11" fill="#6f6d69"/><ellipse cy="-11" rx="8" ry="8.6"/></g>` }).join('') }).join('')
  const city = Array.from({ length: 15 }, (_, i) => `<path d="M${W * 0.62 + i * 17} 190V${n1(190 - 18 - r() * 66)}h13V190Z"/>`).join('')
  const plough = Array.from({ length: 19 }, (_, i) => `M${W / 2 + (i - 9) * 30} 196L${W / 2 + (i - 9) * 230} ${H}`).join('')
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#2b8a45"/><rect width="${W}" height="192" fill="#a6e0b4"/><g fill="#4d9f63">${city}</g><path d="M0 190H${W}V${H}H0Z" fill="#2f9a4c"/><path d="${plough}" stroke="#1d6b33" stroke-width="5" fill="none" opacity=".7"/>${people}<path d="M0 ${H - 78}H${W}V${H}H0Z" fill="#0d3a1b"/><path d="M0 ${H - 78}H${W}" stroke="#7cc48d" stroke-width="7"/><path d="M0 0H26V${H}H0ZM${W - 26} 0H${W}V${H}H${W - 26}Z" fill="#0d3a1b"/>`, wide ? 'is-w' : 'is-n')
})
export const crossing = () => svg(1600, 460, `<rect width="1600" height="460" fill="#a6e0b4"/><path d="M0 268Q500 248 900 264T1600 256V460H0Z" fill="#2f9a4c"/><path d="M0 330Q700 300 1600 334V460H0Z" fill="#1f7a39"/><path d="M-20 460L560 330M260 460L690 326M560 460L820 324M880 460L950 324M1200 460L1080 326M1540 460L1220 330" stroke="#155a29" stroke-width="7"/>${giant(620, 296, 1.15, '#17502a')}${giant(1010, 284, 0.9, '#1d5d32')}<path d="M330 392V300M298 324H364" stroke="#0f3d1d" stroke-width="7"/><path d="M302 324l-8 34 14-10 8 22 6-40M352 324l10 28-14-6" fill="#0f3d1d"/>`)

export const city = () => {
  const r = dice(9)
  const back = Array.from({ length: 34 }, (_, i) => `<rect x="${i * 50 - 20}" y="${n1(150 + r() * 210)}" width="46" height="500" fill="${i % 2 ? '#b7a4dc' : '#a893d2'}"/>`).join('')
  const front = Array.from({ length: 15 }, (_, i) => {
    const x = i * 112 - 30, t = 230 + r() * 210, w = 84 + r() * 20
    const lines = Array.from({ length: 13 }, (_, q) => `M${x + 9} ${n1(t + 20 + q * 27)}H${n1(x + w - 9)}`).join('')
    const stain = i % 3 === 1 ? `<path d="M${x} ${n1(t + 64)}Q${n1(x + w * 0.5)} ${n1(t + 30)} ${n1(x + w)} ${n1(t + 78)}V${n1(t + 150)}q-8 60 -16 4q-10 -26 -18 34q-9 60 -16 -14q-10 -34 -20 22q-8 30 -14 -36Z" fill="#6b4326"/>` : ''
    return `<rect x="${x}" y="${n1(t)}" width="${n1(w)}" height="500" fill="${['#7a5cb4', '#6b4da6', '#8468bb'][i % 3]}"/><path d="${lines}" stroke="#c9b9e8" stroke-width="7" opacity=".45"/>${stain}`
  }).join('')
  return svg(1600, 760, `<rect width="1600" height="760" fill="#e0d5f3"/>${back}${front}<path d="M-20 700Q800 560 1620 690V738Q800 606 -20 748Z" fill="#3a2766"/><path d="M-20 694Q800 554 1620 684" stroke="#d9ccf0" stroke-width="5" fill="none"/>${[120, 420, 1180, 1480].map((x) => `<path d="M${x} 640h34V780h-34Z" fill="#3a2766"/>`).join('')}${giant(820, 632, 1.5, '#24163f')}`)
}
/** The corner of the hall: the man down in it, the people round him, and the way they open. */
export const corner = () => {
  const spots: [number, number, number][] = [[470, 470, 250], [560, 440, 230], [1040, 440, 230], [1135, 470, 250], [380, 530, 290], [505, 545, 300], [1100, 545, 300], [1225, 530, 290], [250, 610, 345], [395, 630, 355], [530, 640, 350], [1075, 640, 350], [1210, 630, 355], [1350, 610, 345], [120, 720, 420], [300, 745, 430], [470, 750, 425], [1135, 750, 425], [1310, 745, 430], [1490, 720, 420]]
  return svg(1600, 760, `<path d="M0 0H800V400L0 660Z" fill="#cdbbee"/><path d="M1600 0H800V400L1600 660Z" fill="#b7a1e0"/><path d="M0 660L800 400L1600 660V760H0Z" fill="#8568bd"/><path d="M800 0V400" stroke="#8568bd" stroke-width="5"/><path d="M800 440L690 760H910Z" fill="#a98fd8"/><g fill="#24163f"><ellipse cx="800" cy="462" rx="74" ry="12" opacity=".4"/><circle cx="792" cy="366" r="23"/><path d="M758 392Q796 376 824 398L846 424L834 456H752Q742 420 758 392Z"/><path d="M764 402L742 372L786 352M822 404L836 370L800 350" fill="none" stroke="#24163f" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></g>${spots.map(([x, y, h], i) => person(x, y, h, i)).join('')}`)
}
/** The fourteen and the doctor. Each one's place is set by `room` below; --x is a share of the width. */
const LIFT = [0.05, 0.12, 0.19, 0.27, 0.34, 0.42, 0.49, 0.56, 0.62, 0.69, 0.76, 0.83, 0.9, 0.96]
export const lift = () => `<div class="rv-lift" data-lift>${svg(1600, 760, `<rect width="1600" height="760" fill="#e9bd3f"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 200 + 7}" y="70" width="186" height="560" fill="${i % 2 ? '#f0cb5c' : '#f4d472'}"/>`).join('')}<path d="M0 0H1600V46H0Z" fill="#b98a10"/><path d="M220 14H620V32H220ZM980 14H1380V32H980Z" fill="#fff3c4"/><path d="M0 630H1600V760H0Z" fill="#a87b0c"/><path d="M0 430H1600" stroke="#a87b0c" stroke-width="13"/>`)}${LIFT.map((_, i) => `<i class="rv-p" style="--k:${i}">${svg(150, 420, person(75, 412, i % 2 ? 372 : 398, i))}</i>`).join('')}<i class="rv-p is-him">${svg(150, 420, `<g transform="translate(75 412)" fill="#4a3300"><path d="${body(390, 1, false)}"/><ellipse cy="-361" rx="21" ry="26"/></g>`)}</i></div>`
/** Where the fourteen stand when the doctor is at `c` (0 to 1): the same people in less room, with a gap round him. */
export const room = (c: number): number[] => LIFT.map((b) => (b < c ? 0.03 + (b / c) * (c - 0.15) : c + 0.12 + ((b - c) / (1 - c)) * (0.85 - c)))

export const tubes = () => {
  const tube = (x: number, y: number, s: number, i: number) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><path d="M-22 0V-96L-12 -${74 + (i * 13) % 20}L-3 -110L8 -${70 + (i * 7) % 24}L22 -100V0Z" fill="#fff0b8" opacity=".62"/><path d="M-26 0H26V14H-26Z" fill="#6b4b00"/><path d="M-10 14q8 26 14 0M8 14q5 16 9 0" stroke="#6b4326" stroke-width="7" fill="none"/></g>`
  return svg(1600, 760, `<rect width="1600" height="760" fill="#c08f12"/><path d="M0 760L520 300H1080L1600 760Z" fill="#8a6303"/>${[0, 1, 2, 3, 4].map((j) => { const s = 0.5 + j * 0.24, y = 130 + j * 142; return Array.from({ length: 24 }, (_, i) => { const x = 40 + i * 66 * (0.75 + s * 0.6); return Math.abs(x - 800) < 190 + j * 120 || x > 1600 ? '' : tube(x, y, s, i + j) }).join('') }).join('')}<ellipse cx="830" cy="662" rx="330" ry="24" fill="#000" opacity=".28"/>${giant(840, 660, 2.6, '#3d2a00')}`)
}
/** Off the mirror: through three walls, and still again on the next mirror. */
export const roll = () => {
  const wall = (x: number) => `<path d="M${x} 40L${x + 74} 8V292L${x} 344Z" fill="#dfe4e1"/><path d="M${x} 40L${x - 20} 36V340L${x} 344Z" fill="#69726f"/><ellipse cx="${x + 37}" cy="190" rx="25" ry="47" fill="#5f6866"/><ellipse cx="${x + 42}" cy="190" rx="18" ry="41" fill="#b9c2bf"/><path d="M${x + 25} 213L${x + 59} 209Q${x + 54} 230 ${x + 42} 231Q${x + 30} 230 ${x + 25} 213Z" fill="#8f9997"/>`
  return svg(1600, 360, `<rect width="1600" height="360" fill="#b9c2bf"/><path d="M0 236H1600V360H0Z" fill="#8f9997"/><path d="M0 254H1196" stroke="#5f6866" stroke-width="9" stroke-dasharray="64 20"/>${[270, 590, 910].map((q) => wall(q)).join('')}<path d="M1180 60L1420 26V304L1180 338Z" fill="#2f3b39"/><path d="M1194 74L1406 44V290L1194 322Z" fill="#d5e0df"/><path d="M1194 200L1300 58H1350L1194 266Z" fill="#fff" opacity=".6"/><g transform="translate(1300 186)"><ellipse cx="7" cy="9" rx="43" ry="50" fill="#2f3b39" opacity=".45"/><ellipse rx="42" ry="49" fill="#d1321f"/><ellipse rx="31" ry="37" fill="none" stroke="#6e1509" stroke-width="5"/><path d="${SIGN}" transform="scale(.62 .72)" stroke="#6e1509" stroke-width="8"/></g>`, '', 'xMax')
}
/** What the people at the mirror saw before it closed. */
export const face = () => svg(900, 640, `<rect width="900" height="640" fill="#8fbaff"/><path d="M0 250Q400 226 900 254V640H0Z" fill="#2f6bd0"/><path d="M0 400Q450 350 900 410V640H0Z" fill="#2458b4"/><g fill="#0d2a63" stroke="#0d2a63" stroke-linecap="round"><path d="M250 330C300 170 620 170 660 330L700 470H210Z" stroke="none"/><path d="M280 330C130 340 190 470 96 560" fill="none" stroke-width="70"/><path d="M640 330C770 350 720 470 800 540" fill="none" stroke-width="70"/></g><ellipse cx="455" cy="380" rx="128" ry="160" fill="#1c448f"/><ellipse cx="430" cy="350" rx="84" ry="112" fill="#2a57ab"/><g fill="#0a1f4a"><circle cx="410" cy="330" r="9"/><circle cx="486" cy="368" r="9"/><circle cx="436" cy="428" r="9"/></g>`)

/** The six strokes cut deepest in the disc: the sign on the stone the grandfather wore. */
const SIGN = 'M0 -34V34M-29 -17L29 17M29 -17L-29 17'
export const pendant = () => `<svg class="rv-sign" viewBox="0 0 300 210" aria-hidden="true" focusable="false"><path d="M24 -6C40 70 110 74 150 92C190 74 260 70 276 -6" fill="none" stroke="#2a2620" stroke-width="4"/><path d="M106 118Q112 86 150 84Q196 86 200 130Q198 188 150 192Q100 184 106 118Z" fill="#8a2a1a" stroke="#2a2620" stroke-width="4"/><path d="${SIGN}" transform="translate(152 138)" stroke="#1d0704" stroke-width="8"/></svg>`

/** One disc set in the wall, or the place where one is missing. */
const socket = (gone: boolean, bright: boolean) => (gone ? '<circle r="42" fill="#2a0704"/><circle r="30" fill="#f7e6dc" opacity=".85"/>' : `<circle r="42" fill="#5e130a"/><circle r="35" fill="${bright ? '#d1321f' : '#c02a18'}"/><circle r="24" fill="none" stroke="#5e130a" stroke-width="5"/><path d="${SIGN}" transform="scale(.42)" stroke="#5e130a" stroke-width="13"/>`)
/** The same wall from close up, with the empty place in the middle: a rest among the papers. No ids, so it can share the page with `array`. */
export const wall = () => {
  const r = dice(17)
  const cells = [0, 1, 2].flatMap((j) => Array.from({ length: 13 }, (_, i) => `<g transform="translate(${800 + (i - 6) * 150 + (j === 1 ? 0 : 75)} ${40 + j * 190}) scale(1.6)">${socket(j === 1 && i === 6, r() > 0.5)}</g>`)).join('')
  return svg(1600, 460, `<rect width="1600" height="460" fill="#7c1f12"/>${cells}`)
}
export const array = () => {
  const r = dice(13)
  const cells: string[] = []
  for (let j = 0; j < 6; j++) for (let i = 0; i < 25; i++) {
    const a = ((i - 12) / 12) * 1.42, x = 800 + Math.sin(a) * 800, w = Math.max(0.16, Math.cos(a)), y = 78 + j * 122 + (1 - w) * (j - 2.5) * 38
    if (Math.abs(x - 800) < 176) continue
    const gone = (i * 5 + j * 11) % 37 === 3
    cells.push(`<g transform="translate(${n1(x)} ${n1(y)}) scale(${n2(w)} 1)">${socket(gone, !gone && r() > 0.5)}</g>`)
  }
  const holes = Array.from({ length: 22 }, (_, i) => `<circle cx="${n1(((i * 97) % 640))}" cy="${n1(40 + ((i * 173) % 700))}" r="12"/>`).join('')
  return svg(1600, 760, `<defs><linearGradient id="rv-wall"><stop offset="0" stop-color="#3f0c06"/><stop offset=".5" stop-color="#9c2a19"/><stop offset="1" stop-color="#3f0c06"/></linearGradient><linearGradient id="rv-col"><stop offset="0" stop-color="#5a140b"/><stop offset=".4" stop-color="#c24a36"/><stop offset="1" stop-color="#48100a"/></linearGradient><clipPath id="rv-cut"><path d="M690 0H910V760H690Z"/></clipPath></defs><rect width="1600" height="760" fill="url(#rv-wall)"/>${cells.join('')}<g class="rv-beam" stroke="#fff6e6" stroke-width="7"><path d="M906 322L1284 322"/><path d="M694 566L330 566"/></g><path d="M690 0H910V760H690Z" fill="url(#rv-col)"/><g clip-path="url(#rv-cut)" fill="#2a0704"><g class="rv-spin">${holes}<g transform="translate(640 0)">${holes}</g></g></g>`)
}
/** Everybody the cameras have filmed, over the four colours, and their heads turning to whoever is reading. */
export const all = () => both((wide) => {
  const [W, H] = wide ? [1600, 900] : [700, 1040]
  const band = ['#2f6bd0', '#2f9a4c', '#7a52b8', '#d9a413'].map((c, i) => wide ? `<rect x="${i * 400}" width="401" height="900" fill="${c}"/>` : `<rect y="${i * 260}" width="700" height="261" fill="${c}"/>`).join('')
  return svg(W, H, band + (wide ? rows([22, 18, 14, 10], W, 330, 880, 230, 560, 21, 1) : rows([10, 9, 8, 7, 5], W, 300, 1020, 220, 460, 21, 1)), wide ? 'is-w' : 'is-n')
})
/** The disc on its way to the mirror: the button at the end of each part. */
export const mirror = `<svg viewBox="0 0 300 220" aria-hidden="true" focusable="false"><path d="M6 6H294V214H6Z" fill="#2f3b39"/><path d="M18 18H282V202H18Z" fill="#cfdcda"/><path d="M60 18H150L80 202H18V130Z" fill="#fff" opacity=".6"/><path d="M200 18H232L162 202H130Z" fill="#fff" opacity=".4"/></svg>`
