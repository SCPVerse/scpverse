// The room of the four questions on /scp/4000: the fireplace of the game, wider, so that the words fit in its mouth, and three who
// sit by it, seen from behind. Same paper as the rest: sheets one over the other, and a short shadow. The light is paper too.
const SH = '#050a07'
const n = (v: number) => Math.round(v * 10) / 10
const cut = (d: string, fill: string, s = 6, more = '') => `<path d="${d}" transform="translate(${n(s * 0.5)} ${s})" fill="${SH}" opacity=".34"/><path d="${d}" fill="${fill}"${more}/>`
const box = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`
const rnd = (i: number) => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q) }
const svg = (cls: string, w: number, h: number, body: string) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`

/** One tongue, its foot at x, y. */
const tongue = (x: number, y: number, w: number, h: number, lean: number) => `M${n(x - w / 2)} ${n(y)}C${n(x - w * 0.72)} ${n(y - h * 0.36)} ${n(x - w * 0.1)} ${n(y - h * 0.5)} ${n(x + lean)} ${n(y - h)}C${n(x + lean + w * 0.12)} ${n(y - h * 0.62)} ${n(x + w * 0.76)} ${n(y - h * 0.42)} ${n(x + w / 2)} ${n(y)}Q${n(x)} ${n(y + w * 0.16)} ${n(x - w / 2)} ${n(y)}z`
/** Across the mouth, and how wide, how tall and how bent, in parts of it. */
const FIRES: [string, number[][]][] = [
  ['#a8361a', [[-0.33, 0.3, 0.56, -10], [-0.07, 0.36, 0.86, 8], [0.2, 0.32, 0.62, 14], [0.38, 0.2, 0.4, 8]]],
  ['#d9582b', [[-0.38, 0.18, 0.28, 6], [-0.21, 0.27, 0.48, 9], [0.06, 0.32, 0.64, -9], [0.29, 0.25, 0.42, -6]]],
  ['#f2a23a', [[-0.13, 0.22, 0.34, -6], [0.11, 0.24, 0.46, 7], [0.31, 0.13, 0.2, 4]]],
  ['#ffe7ad', [[-0.05, 0.14, 0.18, 4], [0.14, 0.12, 0.26, -4]]],
]
/** The same fire when it speaks: small and whole, never the big one pressed flat. */
const LOW: [string, number[][]][] = [
  ['#a8361a', [[-0.3, 0.13, 0.7, -6], [-0.15, 0.15, 0.9, 6], [0.02, 0.17, 1, -5], [0.19, 0.15, 0.86, 7], [0.32, 0.11, 0.62, 4]]],
  ['#d9582b', [[-0.24, 0.12, 0.66, 5], [-0.07, 0.14, 0.82, 6], [0.11, 0.14, 0.84, -6], [0.26, 0.11, 0.62, -4]]],
  ['#f2a23a', [[-0.18, 0.09, 0.5, -4], [0.03, 0.11, 0.64, 5], [0.2, 0.09, 0.52, 4]]],
  ['#ffe7ad', [[-0.08, 0.06, 0.36, 3], [0.1, 0.07, 0.44, -3]]],
]
/** Wide, for a big screen; tall, for a phone. m: the mouth, its left side, width, the height where the arch begins, and the point that bends it. */
const SIZE = {
  wide: { W: 860, H: 640, L: 62, R: 798, top: 152, slab: 36, m: { x: 124, w: 612, y: 268, c: 136 }, rows: 14, across: 8 },
  tall: { W: 360, H: 424, L: 6, R: 354, top: 60, slab: 20, m: { x: 28, w: 304, y: 118, c: 50 }, rows: 13, across: 6 },
}
type Kind = keyof typeof SIZE
const arch = ({ m, H }: (typeof SIZE)[Kind], k = 0) => `M${n(m.x - k)} ${H}V${m.y}Q${m.x + m.w / 2} ${n(m.c - k * 1.7)} ${n(m.x + m.w + k)} ${m.y}V${H}z`

/** A black feather, its bare quill down in the jar. */
const feather = (x: number, y: number, a: number, k: number) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 40C2 0-2-60 4-132" fill="none" stroke="#c9b88f" stroke-width="5" stroke-linecap="round"/>${cut('M0-22C-15-34-21-62-17-92-14-122-4-142 12-154 20-134 22-104 17-78 14-56 9-36 0-22Z', '#0b0f0c', 4)}<path d="M0-22C3-60 2-100 10-140" fill="none" stroke="#59665a" stroke-width="3"/><path d="M-19-74l13 9M-17-96l12 8M19-88l-12 10" stroke="#1f3829" stroke-width="4"/></g>`
/** What stands over it: a clock stopped at the minute the floor gave way, three black feathers in a jar, a bowl of bone meal, and a picture of trunks, its plate scratched blank. */
const shelf = (k: number, y: number, xs: number[]) => {
  const at = (x: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
  return at(xs[0], `${cut('M-46 0V-50C-46-84-26-100 0-100S46-84 46-50V0Z', '#6e5637', 5)}<path d="M-54 0h108v-10h-108z" fill="#8b6a44"/><circle cy="-52" r="31" fill="#c9b88f"/><circle cy="-52" r="26" fill="#f8f1de"/><path d="M0-52L13.600-62M0-52L-20.500-56.400" stroke="#131a15" stroke-width="4.500" stroke-linecap="round"/><path d="M0-74v5M0-35v5M22-52h-5M-22-52h5" stroke="#8b6a44" stroke-width="3"/>`)
    + at(xs[1], `${feather(-4, -58, -19, 0.5)}${feather(1, -62, 6, 0.62)}${feather(5, -56, 31, 0.5)}${cut('M-9-46H9V-34C24-30 27-20 27-10V0H-27V-10C-27-20-24-30-9-34Z', '#6b4231', 4)}<path d="M-12-50h24v8h-24z" fill="#8a5a41"/><path d="M-19-12q1-10 9-13" fill="none" stroke="#a9704f" stroke-width="4" stroke-linecap="round"/>`)
    + at(xs[2], `<path d="M-26-26C-14-46 14-46 28-26Z" fill="#f8f1de"/>${cut('M-38-28H38C36-8 22 0 0 0S-36-8-38-28Z', '#59665a', 4)}<path d="M14-34L44-62" stroke="#eadfc6" stroke-width="9" stroke-linecap="round"/><circle cx="44" cy="-66" r="7" fill="#eadfc6"/><circle cx="50" cy="-59" r="7" fill="#eadfc6"/>`)
}

const back = (kind: Kind) => {
  const s = SIZE[kind], { W, H, L, R, top, m } = s, cx = W / 2, bh = (H - top) / s.rows
  let bricks = ''
  for (let r = 0; r < s.rows; r++) for (let i = -1; i < s.across; i++) {
    const w = (R - L) / s.across, sooty = 1 - Math.abs(L + (i + 0.5 + (r % 2) / 2) * w - cx) / (m.w * 0.4) - Math.max(0, H - r * bh > m.y ? 9 : 0) + rnd(r * 5 + i) * 0.4, x0 = Math.max(L, L + (i + (r % 2) / 2) * w), x1 = Math.min(R, L + (i + 1 + (r % 2) / 2) * w), y = H - (r + 1) * bh
    if (x1 - x0 < 6) continue
    bricks += `<path d="${box(x0 + 1.5, y + 1.5, x1 - x0 - 3, bh - 3)}" fill="${(sooty > 0.75 ? ['#1c2a22', '#223229'] : sooty > 0.3 ? ['#293b31', '#2f4337'] : ['#3d5344', '#46604d', '#354a3d', '#4d6853'])[Math.floor(rnd(r * 13 + i * 5) * (sooty > 0.3 ? 2 : 4))]}"/>`
  }
  const burn = (list: typeof FIRES, cls: string, tall: number) => list.map(([c, l], i) => `<g class="${cls} ${cls}${i}"><g>${l.map(([x, w, h, b]) => `<path d="${tongue(cx + x * m.w, H - m.w * 0.07, w * m.w, h * tall, (b * m.w) / 600)}" fill="${c}"/>`).join('')}</g></g>`).join('')
  // the bricks behind the flames, almost gone in the dark
  let deep = ''
  for (let r = 0; r < s.rows; r++) for (let i = 0; i < 7; i++) if (rnd(r * 7 + i * 3) > 0.45) deep += box(m.x + ((i + (r % 2) / 2) * m.w) / 6.5, H - (r + 1) * bh * 1.1, m.w / 6.5 - 5, bh * 1.1 - 5)
  const cap = `M${L - (kind === 'wide' ? 44 : 6)} ${top - s.slab}H${R + (kind === 'wide' ? 44 : 6)}L${R + (kind === 'wide' ? 18 : 2)} ${top + 4}H${L - (kind === 'wide' ? 18 : 2)}Z`
  const u = m.w, over = kind === 'wide'
    ? `<path d="M118 -400H742V${top - s.slab}H118Z" fill="#1f3829"/>${cut('M372 -44H488V88H372Z', '#6e5637')}<path d="M386 -30H474V62H386Z" fill="#c9b88f"/><path d="M386 -30H474V62H386Z" fill="#cfd8b6"/><path d="M386 40Q430 26 474 42V62H386Z" fill="#8fae6a"/><path d="M396 -30h7l2 74h-12zM421 -30h10l3 72h-16zM449 -30h6l3 73h-12zM466 -30h8v76h-10z" fill="#4f7350"/><path d="M408 -30h5l1 66h-8zM438 -30h5l2 66h-9z" fill="#8fae6a"/><path d="M404 68H456V82H404Z" fill="#c9b88f"/><path d="M409 73l12 4M415 71l16 7M428 72l13 6M438 71l13 7M411 78l10-5M432 79l12-7" stroke="#6e5637" stroke-width="2"/>${shelf(1, top - s.slab, [196, 640, 726])}`
    : shelf(0.56, top - s.slab, [66, 240, 298])
  return `${over}${cut(`M${L} ${top - 2}H${R}V${H}H${L}Z`, '#22322a')}${bricks}
    ${cut(cap, '#d8caa6')}
    ${cut(arch(s, u * 0.036), '#c9b88f', 5)}<path class="tq-hot" d="${arch(s, u * 0.014)}" fill="#f2a23a"/><path d="${arch(s)}" fill="#0b0705"/><path d="${arch(s, -u * 0.035)}" fill="#33110a"/><clipPath id="tq-c-${kind}"><path d="${arch(s, -u * 0.035)}"/></clipPath><g clip-path="url(#tq-c-${kind})"><path d="${deep}" fill="#3d170d"/></g>
    <clipPath id="tq-m-${kind}"><path d="${arch(s)}"/></clipPath><g clip-path="url(#tq-m-${kind})">${burn(FIRES, 'tq-fl', (H - m.c) * 0.86)}${burn(LOW, 'tq-lo', u * (kind === 'wide' ? 0.165 : 0.21))}</g>`
}
/** In front of what burns: the iron, the logs, and what is left under them. */
const fore = (kind: Kind) => {
  const { W, H, m } = SIZE[kind], k = m.w / 612, slab = kind === 'wide'
    ? `${cut('M22 0H838L874 30H-14Z', '#94a08c', 9)}<path d="M-14 30H874V48H-14Z" fill="#59665a"/><path d="M250 0l-12 30M560 0l9 30M690 12l40 3" stroke="#7b8875" stroke-width="3"/><path d="M286 8q40-10 84-2 50-8 96 4-70 10-180-2z" fill="#c9cab8"/>`
    : `${cut('M-20 0H380V16H-20Z', '#94a08c', 6)}<path d="M-20 16H380V27H-20Z" fill="#59665a"/><path d="M110 3q50-8 110 2-50 8-110-2z" fill="#c9cab8"/>`
  const dog = (x: number) => `${cut(`M${x - 7} 0V-74h14V0z`, '#1a211c', 4)}<circle cx="${x}" cy="-80" r="13" fill="#2c352f"/><path d="M${x - 22} 0h44v-9h-44z" fill="#1a211c"/>`
  const log = (x: number, y: number, w: number, r: number, a: number, c: string, d: string) => `<g transform="translate(${x} ${y}) rotate(${a})">${cut(`M0 ${-r}H${w}V${r}H0Z`, c, 5)}<path d="M20 ${-r * 0.3}h${w * 0.3}M${w * 0.5} ${r * 0.35}h${w * 0.32}" stroke="${d}" stroke-width="5" stroke-linecap="round"/><ellipse rx="${r * 0.62}" ry="${r}" fill="#a5855a"/><ellipse rx="${r * 0.36}" ry="${r * 0.62}" fill="none" stroke="#6e5637" stroke-width="4"/></g>`
  return `<g transform="translate(${W / 2} ${H}) scale(${n(k * 100) / 100})"><path class="tq-ash" d="M-214 0C-190-26-120-22-70-26-10-36 60-24 110-28 170-28 204-18 220 0Z" fill="#d9582b"/><path class="tq-ash" d="M-150 0C-120-16-60-12-10-18 60-22 120-14 156 0Z" fill="#ffdf9a"/>${log(-176, -80, 336, 19, -3, '#4a2f1c', '#2c1a0f')}<g class="tq-lick"><path d="${tongue(-112, -48, 46, 54, -5)}${tongue(18, -48, 54, 60, 6)}${tongue(128, -48, 42, 48, -4)}" fill="#d9582b"/><path d="${tongue(-106, -48, 24, 30, 3)}${tongue(26, -48, 28, 36, -3)}${tongue(124, -48, 22, 26, 2)}" fill="#ffdf9a"/></g>${log(-202, -43, 392, 22, 0, '#3a2415', '#23150c')}${cut('M-240-22H240v9H-240Z', '#1a211c', 3)}<path d="M-120-22v-12M0-22v-12M120-22v-12" stroke="#1a211c" stroke-width="8"/>${dog(-232)}${dog(232)}</g><g transform="translate(0 ${H})">${slab}</g>`
}
const both = (cls: string, f: (k: Kind) => string) => (Object.keys(SIZE) as Kind[]).map((k) => svg(`${cls} is-${k}`, SIZE[k].W, SIZE[k].H, f(k))).join('')
export const hearth = (): string => both('tq-back', back)
export const front = (): string => both('tq-fore', fore)

/** The paper, closed in a hand. */
const WAD = 'M20 34L44 6 68 18 98 12 116 46 98 70 108 98 72 114 46 102 16 106 4 68Z'
export const ball = (): string => svg('tq-ball', 120, 120, `<path class="tq-rim" d="${WAD}" fill="#f2a23a" stroke="#f2a23a" stroke-width="12" stroke-linejoin="round"/><path d="${WAD}" fill="#f8f1de"/><path d="M44 6L56 46 20 34ZM98 12L56 46 78 62 116 46ZM16 106L38 76 46 102ZM4 68L38 76 56 46ZM72 114L78 62 108 98Z" fill="#d8caa6"/><path d="M38 76L78 62 72 114 46 102ZM56 46L68 18 98 12Z" fill="#eadfc6"/><path d="M56 46L78 62 38 76Z" fill="#c9b88f"/><path class="tq-char" d="${WAD}" fill="#1a0d08"/>`)

/* ---- three who sit by it. The side turned to the fire is lit. */
let made = 0
/** A sheet with the light along its right side: the light is the same sheet, and the colour moves off it. */
const lit = (d: string, fill: string, dx = -7, dy = 3, s = 6) => {
  const id = `tq-s${made++ % 40}`
  return `${cut(d, fill, s)}<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path class="tq-lit" d="${d}" fill="#f2a23a"/><path d="${d}" fill="${fill}" transform="translate(${dx} ${dy})"/></g>`
}
export const siblings = (): string => {
  made = 0
  const eldest = `${lit('M30 326C64 306 192 306 226 326L252 370H8Z', '#2e5039')}${lit('M52 216C56 178 88 160 128 158S198 178 204 216C214 262 214 300 220 340H34C40 300 42 262 52 216Z', '#4f7350')}<path d="M84 210C80 250 78 290 76 336M168 212C176 250 178 290 182 336" fill="none" stroke="#3f5f42" stroke-width="5"/><path d="M118 138h32v34h-32z" fill="#8a5a41"/>${lit('M92 164C108 148 150 148 168 164L160 184C142 172 116 172 100 184Z', '#c9b88f', -5, 2, 4)}${lit('M160 74C180 78 188 96 184 114 180 132 166 144 148 146Z', '#b07a52', -5, 1, 0)}${lit('M88 100C88 64 112 46 134 46 162 46 172 66 170 96 170 128 156 150 130 150 106 150 88 130 88 100Z', '#3b2a1a', -5, 2, 3)}${lit('M96 36A24 22 0 1 1 144 36A24 22 0 1 1 96 36Z', '#3b2a1a', -5, 2, 3)}<path d="M100 48q20 10 42 0" fill="none" stroke="#c9b88f" stroke-width="5"/>`
  const middle = `${lit('M204 350C222 322 272 326 302 336 332 326 384 322 400 350L392 370H212Z', '#1c3327')}${lit('M236 250C244 216 270 206 302 206S358 218 366 250C372 286 372 314 374 344H230C232 314 232 286 236 250Z', '#8b6a44')}<path d="M238 262q64 18 128 0M234 288q68 18 138 0M232 314q70 18 142 0" fill="none" stroke="#6e5637" stroke-width="7"/><path d="M288 186h30v30h-30z" fill="#8a5a41"/>${lit('M330 130C348 134 354 150 350 166 346 182 334 192 318 194Z', '#b07a52', -5, 1, 0)}${lit('M266 156C264 126 282 108 304 108 330 108 342 128 340 154 338 180 324 196 304 196 282 196 268 180 266 156Z', '#5a3a22', -5, 2, 3)}${lit('M262 146C258 108 280 92 304 92S350 108 346 146Q304 160 262 146Z', '#c9b88f', -5, 2, 3)}<path d="M264 142q40 14 80 0" fill="none" stroke="#a8925f" stroke-width="10" stroke-dasharray="6 5"/>${lit('M290 84A14 14 0 1 1 318 84A14 14 0 1 1 290 84Z', '#eadfc6', -4, 2, 3)}`
  const arm = `${lit('M176 188C222 196 262 214 296 240L284 268C250 252 216 246 180 246Z', '#4f7350', -3, 4)}${lit('M284 240C300 236 316 246 318 258 312 270 292 274 280 266Z', '#b07a52', -3, 3, 3)}`
  const cloth = `${cut('M494 238C490 210 498 186 508 188 518 192 514 218 508 240ZM512 240C520 214 536 196 544 202 550 212 534 232 524 246Z', '#f8f1de', 3)}${cut('M488 252C488 236 500 230 512 230S536 238 536 254 524 276 512 276 488 268 488 252Z', '#f8f1de', 3)}<circle cx="503" cy="250" r="3.600" fill="#131a15"/><path d="M517 246l8 8M525 246l-8 8" stroke="#131a15" stroke-width="3"/><path d="M508 262h9M512 258v8" stroke="#b23d1e" stroke-width="2.500"/>`
  const youngest = `${cloth}${lit('M404 292C408 264 426 254 450 254S492 266 496 292C502 318 508 344 518 370H382C392 344 398 318 404 292Z', '#d8caa6')}<path d="M384 366q66-12 132 0" fill="none" stroke="#b9a77e" stroke-width="6"/><path d="M426 290q24 9 48 0M450 262v92" fill="none" stroke="#b9a77e" stroke-width="4"/>${lit('M470 270C492 262 512 262 522 270L518 288C504 284 490 290 478 294Z', '#d8caa6', -2, 4, 3)}<path d="M438 238h24v22h-24z" fill="#b07a52"/>${lit('M416 206C398 194 380 206 380 238 394 242 412 232 422 218Z', '#a5673a', -4, 2, 3)}${lit('M484 206C502 192 520 204 520 234 506 240 488 232 478 218Z', '#a5673a', -4, 2, 3)}${lit('M414 212C414 186 430 174 450 174S486 186 486 212 470 248 450 248 414 238 414 212Z', '#a5673a', -5, 2, 3)}<path d="M450 176V246" stroke="#7f4c29" stroke-width="4"/><circle cx="416" cy="212" r="6" fill="#b23d1e"/><circle cx="484" cy="212" r="6" fill="#b23d1e"/>`
  // a rug, worn thin in the middle, and the three shadows on it
  let fringe = ''
  for (let i = 0; i < 9; i++) fringe += `M${n(4 - i * 5)} ${345 + i * 8}l-17 5M${n(538 + i * 5)} ${345 + i * 8}l17 5`
  const rug = `<path d="${fringe}" stroke="#c9b88f" stroke-width="4" stroke-linecap="round"/>${cut('M6 340H536L582 412H-40Z', '#6b2412', 7)}<path d="M22 349H520L553 402H-11Z" fill="none" stroke="#c9b88f" stroke-width="5"/><path d="M34 357H508L531 394H11Z" fill="#7f2a16"/><path class="tq-cast" d="M16 366C-4 372-22 380-32 390H330C420 388 480 378 520 370Z" fill="${SH}"/>`
  return svg('tq-sit', 560, 380, `${rug}${eldest}${middle}${arm}${youngest}`)
}
