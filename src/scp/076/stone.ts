// The stone of SCP-076 for the page to read: the patterns that cover the cube (ours, no real people carved these), the animals,
// the open door and the shut one. Every cut is drawn twice: the light on its lower lip, then the dark of the cut.
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
const cut = (d: string, w = 5) => `<g fill='none' stroke-linecap='round' stroke-linejoin='round' stroke-width='${w}'><path d='${d}' transform='translate(1.6 2.2)' stroke='#8f9c9d'/><path d='${d}' stroke='#1c2224'/></g>`
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`

/** One cell of 100 by 100, all lines. */
const MOTIFS = [
  () => ring(50, 50, 40) + ring(50, 50, 27) + ring(50, 50, 13),
  () => [16, 34, 52, 70].map((y) => `M8 ${y + 14}L29 ${y}L50 ${y + 14}L71 ${y}L92 ${y + 14}`).join(''),
  () => 'M10 14H90M10 86H90' + [18, 34, 50, 66, 82].map((x) => `M${x} 14V${x % 4 ? 58 : 86}`).join(''),
  () => 'M50 50h10v-12h-24v26h38v-40h-52v54h66v-66',
  () => 'M10 90A80 80 0 0 1 90 10M30 90A60 60 0 0 1 90 30M50 90A40 40 0 0 1 90 50M70 90A20 20 0 0 1 90 70',
  () => 'M50 8L92 50L50 92L8 50ZM50 28L72 50L50 72L28 50Z',
  () => [20, 50, 80].flatMap((y) => [20, 50, 80].map((x) => ring(x, y, 8))).join(''),
  () => 'M10 22C30 2 40 42 60 22S84 12 92 22M10 50C30 30 40 70 60 50S84 40 92 50M10 78C30 58 40 98 60 78S84 68 92 78',
]
/** The carved wall, one tile of 700 by 700, as a CSS url. */
export function carving(): string {
  const r = rnd(76), out: string[] = []
  let last = -1
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    let k = Math.floor(r() * MOTIFS.length)
    if (k === last) k = (k + 3) % MOTIFS.length
    last = k
    out.push(`<g transform='translate(${x * 100 + 50} ${y * 100 + 50}) rotate(${Math.floor(r() * 4) * 90}) scale(.8) translate(-50 -50)'>${cut(MOTIFS[k](), 4.6)}</g>`)
  }
  for (let y = 0; y < 7; y++) out.push(`<path d='M0 ${y * 100}H700' stroke='#1c2224' stroke-width='3'/><path d='M0 ${y * 100 + 2.5}H700' stroke='#8f9c9d' stroke-width='1.2'/>`)
  return url(700, out.join(''))
}
/** The specks of the stone. */
export function specks(): string {
  const r = rnd(4210), out: string[] = []
  for (let i = 0; i < 420; i++) out.push(`<path d='M${(r() * 396).toFixed(1)} ${(r() * 396).toFixed(1)}h${(0.8 + r() * 2.4).toFixed(1)}v${(0.8 + r() * 1.8).toFixed(1)}h-1.4z' fill='${r() < 0.55 ? '#7d898a' : '#20272a'}' opacity='${(0.35 + r() * 0.6).toFixed(2)}'/>`)
  return url(400, out.join(''))
}
const url = (n: number, s: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${n}' height='${n}'>${s}</svg>`).replace(/'/g, '%27')}")`

/** The face of the cube with the door open: the coffin, the broken chains and the dark. The cut of the page starts at the foot of it. */
export function open(): string {
  const chain = (x1: number, y1: number, x2: number, y2: number, n: number) => Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n, a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
    return `<ellipse cx="0" cy="0" rx="9.500" ry="${i % 2 ? 2.4 : 5}" transform="translate(${(x1 + (x2 - x1) * t).toFixed(1)} ${(y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 9).toFixed(1)}) rotate(${a.toFixed(1)})"/>`
  }).join('')
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M0 0H400V400H0Z" fill="none" stroke="#1c2224" stroke-width="8"/><path d="M84 44H316V400H84Z" fill="#141b1e"/><path d="M84 44H316V400" fill="none" stroke="#a9b7b8" stroke-width="3"/><path d="M84 400V44" fill="none" stroke="#0b0f11" stroke-width="6"/>
    <path d="M118 78H282V400H118Z" fill="#212c30"/><path d="M84 44L118 78M316 44L282 78" stroke="#46565a" stroke-width="2"/>
    <g fill="none" stroke="#9fb4b8" stroke-width="2.600">${chain(120, 82, 164, 148, 5)}${chain(280, 82, 236, 148, 5)}${chain(120, 330, 152, 304, 3)}${chain(280, 330, 248, 304, 3)}</g>
    <path d="M162 134L178 112H222L238 134L232 400H168Z" fill="#3c4b4f" stroke="#a9b7b8" stroke-width="2.500"/><path d="M177 141L186 127H214L223 141V400H177Z" fill="#000"/></svg>`
}
/** The door shut: one lock of half a metre and twenty smaller ones around it. */
export function shut(): string {
  const hole = (x: number, y: number, s: number) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" d="M0-9a7.500 7.500 0 0 1 4 13.800L6.500 15h-13L-4 4.800A7.500 7.500 0 0 1 0-9Z" fill="#0c1012"/>`
  const small = Array.from({ length: 20 }, (_, i) => {
    const a = i / 20 * Math.PI * 2 - Math.PI / 2, x = 200 + Math.cos(a) * 157, y = 200 + Math.sin(a) * 157
    return `<circle cx="${(x + 1.5).toFixed(1)}" cy="${(y + 2.5).toFixed(1)}" r="19" fill="#a9b7b8"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="#39454a" stroke="#14191b" stroke-width="2.500"/>${hole(x, y - 1, 0.8)}`
  }).join('')
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M6 6H394V394H6Z" fill="#566266" stroke="#14191b" stroke-width="7"/><path d="M12 392H392V12" fill="none" stroke="#a9b7b8" stroke-width="2.500"/>${small}
    <circle cx="203" cy="205" r="104" fill="#a9b7b8"/><circle cx="200" cy="200" r="104" fill="#414e53" stroke="#14191b" stroke-width="5"/><circle cx="200" cy="200" r="82" fill="none" stroke="#14191b" stroke-width="5"/><circle cx="201.500" cy="202.500" r="82" fill="none" stroke="#8f9c9d" stroke-width="1.500"/>${Array.from({ length: 12 }, (_, i) => `<path d="M200 104V116" transform="rotate(${i * 30} 200 200)" stroke="#14191b" stroke-width="7"/>`).join('')}${hole(200, 192, 5)}</svg>`
}
/** A dog that sat down to look. The cut goes by in front of its nose. */
export const dog = () => `<svg viewBox="0 0 260 300" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round"><path d="M246 104L212 92L196 62L188 24L166 58L146 74C142 104 126 122 106 146C74 176 56 206 56 246C40 250 20 238 14 212C2 232 14 270 52 276L58 288H128L124 272L150 226L166 288H200L194 274H182L186 196C196 176 200 158 200 140L226 136C240 132 248 120 246 104Z" transform="translate(3 4)" fill="#a9b7b8"/><path d="M246 104L212 92L196 62L188 24L166 58L146 74C142 104 126 122 106 146C74 176 56 206 56 246C40 250 20 238 14 212C2 232 14 270 52 276L58 288H128L124 272L150 226L166 288H200L194 274H182L186 196C196 176 200 158 200 140L226 136C240 132 248 120 246 104Z" fill="#273034" stroke="#14191b" stroke-width="4"/><circle cx="203" cy="92" r="5" fill="#f3f1e4"/><path d="M150 82C158 92 170 96 182 92M112 160C100 190 104 216 126 238M168 150C160 176 156 200 152 222" fill="none" stroke="#8f9c9d" stroke-width="3"/></g></svg>`
/** A gull that did not bother to fly. */
export const gull = () => `<svg viewBox="0 0 280 230" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round"><path d="M18 62L50 48C58 26 92 24 102 48C108 70 120 82 150 88C190 96 226 116 268 150L212 152C190 168 160 172 132 168C74 166 60 112 62 74Z" transform="translate(3 4)" fill="#a9b7b8" stroke="#a9b7b8" stroke-width="4"/><path d="M50 48C58 26 92 24 102 48C108 70 120 82 150 88C190 96 226 116 268 150L212 152C190 168 160 172 132 168C74 166 60 112 62 74Z" fill="#dfe2d8" stroke="#14191b" stroke-width="4"/><path d="M52 47L18 62L62 74Z" fill="#c9a25a" stroke="#14191b" stroke-width="4"/><path d="M112 164V206M132 168V206M98 206H118M122 206H142" fill="none" stroke="#14191b" stroke-width="5"/><path d="M118 108C150 104 206 122 268 150C216 148 150 150 118 108Z" fill="#59676b" stroke="#14191b" stroke-width="4"/><circle cx="78" cy="50" r="4.500" fill="#14191b"/></g></svg>`

/** What is left of the cut: dust, thick where it stops and thinner below. x of 1000 where the cut is, w its half width. */
export function dust(): string {
  const r = rnd(931), out: string[] = []
  for (let i = 0; i < 900; i++) {
    const y = Math.pow(r(), 1.9) * 520, spread = 420 - y * 0.35
    const x = 500 + (r() + r() - 1) * spread, s = (1 - y / 620) * (1.5 + r() * 8)
    out.push(`M${x.toFixed(0)} ${y.toFixed(0)}h${s.toFixed(1)}l${(s * 0.3).toFixed(1)} ${(s * 0.8).toFixed(1)}h${(-s).toFixed(1)}z`)
  }
  return `<svg class="s-dust" viewBox="0 0 1000 540" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="${out.join('')}" fill="#000"/></svg>`
}

/** What the shots left: dents in the stone, flattened bullets, and the steel bar he uses against them. */
export function dents(): string {
  const r = rnd(507)
  const hit = Array.from({ length: 11 }, () => { const x = 40 + r() * 270, y = 30 + r() * 190, s = 7 + r() * 8
    return `<circle cx="${(x + 2).toFixed(0)}" cy="${(y + 3).toFixed(0)}" r="${s.toFixed(1)}" fill="#a9b7b8"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="#1c2224"/><path d="M${(x - s * 1.9).toFixed(0)} ${(y - s).toFixed(0)}l${(s * 1.1).toFixed(0)} ${(s * 0.6).toFixed(0)}M${(x + s * 1.9).toFixed(0)} ${(y + s * 0.4).toFixed(0)}l${(-s).toFixed(0)} ${(-s * 0.2).toFixed(0)}" stroke="#1c2224" stroke-width="2.500"/>` }).join('')
  const bar = Array.from({ length: 17 }, (_, i) => `<path d="M${18 + i * 19} 262l8 -18" stroke="#20160f" stroke-width="3.500"/>`).join('')
  return `<svg class="s-dents" viewBox="0 0 350 290" aria-hidden="true">${hit}<g transform="rotate(-7 175 253)"><path d="M10 253H342" stroke="#14191b" stroke-width="22"/><path d="M12 253H340" stroke="#8d6a4d" stroke-width="15"/><path d="M12 249H340" stroke="#c39a76" stroke-width="3"/>${bar}</g></svg>`
}
/** The cube cut open: the coffin shut, chained to the corners, and frost on everything. */
export function inside(): string {
  const chain = (x1: number, y1: number, x2: number, y2: number, n: number) => Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n, a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
    return `<ellipse rx="13" ry="${i % 2 ? 3 : 7}" transform="translate(${(x1 + (x2 - x1) * t).toFixed(1)} ${(y1 + (y2 - y1) * t).toFixed(1)}) rotate(${a.toFixed(1)})"/>`
  }).join('')
  const r = rnd(93), frost = Array.from({ length: 70 }, () => { const side = Math.floor(r() * 4), u = 40 + r() * 320, v = 36 + r() * r() * 50, [x, y] = [[u, v], [u, 400 - v], [v, u], [400 - v, u]][side], s = 4 + r() * 8
    return `M${(x - s).toFixed(1)} ${y.toFixed(1)}h${(2 * s).toFixed(1)}M${(x - s / 2).toFixed(1)} ${(y - s * 0.87).toFixed(1)}l${s.toFixed(1)} ${(s * 1.74).toFixed(1)}M${(x + s / 2).toFixed(1)} ${(y - s * 0.87).toFixed(1)}l${(-s).toFixed(1)} ${(s * 1.74).toFixed(1)}` }).join('')
  return `<svg class="s-inside" viewBox="0 0 400 400" aria-hidden="true"><path d="M5 5H395V395H5Z" fill="#566266" stroke="#14191b" stroke-width="7"/><path d="M32 32H368V368H32Z" fill="#1b2a30" stroke="#a9b7b8" stroke-width="3"/><path d="M92 92H308V308H92Z" fill="#243840"/><path d="M32 32L92 92M368 32L308 92M32 368L92 308M368 368L308 308" stroke="#3f565e" stroke-width="3"/>
    <g fill="none" stroke="#14191b" stroke-width="9">${chain(42, 42, 168, 140, 7)}${chain(358, 42, 232, 140, 7)}${chain(42, 358, 170, 262, 7)}${chain(358, 358, 230, 262, 7)}</g><path d="M158 108L178 74H222L242 108L234 326H166Z" fill="#54707a" stroke="#0d1417" stroke-width="6"/><path d="M174 116L188 92H212L226 116L220 308H180Z" fill="none" stroke="#a9d6d2" stroke-width="3"/><path d="M200 126V292M186 160H214M186 200H214M186 240H214" stroke="#0d1417" stroke-width="5"/>
    <g fill="none" stroke="#b9ccd0" stroke-width="4.500">${chain(42, 42, 168, 140, 7)}${chain(358, 42, 232, 140, 7)}${chain(42, 358, 170, 262, 7)}${chain(358, 358, 230, 262, 7)}${chain(164, 200, 236, 200, 4)}</g><path d="${frost}" stroke="#dcefee" stroke-width="1.800" opacity=".8"/></svg>`
}
/** Three scenes cut into the wall, in the same line as the patterns: the ship, the private room, the keys. */
const SCENES = {
  ship: 'M40 206C60 252 80 262 120 262H300C338 262 356 236 372 200L336 206H76ZM120 206V60M250 206V46M120 70C164 84 172 128 124 158M120 70C96 96 92 134 116 158M250 56C304 76 312 132 254 164M250 56C222 88 218 136 246 164M166 206V158H214V206M176 206V168H204V206M20 286C50 270 70 302 100 286S150 270 180 286S230 302 260 286S310 270 340 286S370 300 384 290',
  show: 'M30 286H370M60 286V80L200 30L340 80V286M84 286V96M316 286V96M84 96H316M150 236V136H250V236ZM164 222V150H236V222M136 236H264V286M200 36V96M178 96L160 124M222 96L240 124M200 96V122M112 286V232M288 286V232M112 232C126 246 128 264 112 270M288 232C274 246 272 264 288 270',
  keys: `${ring(96, 96, 40)}${ring(96, 96, 22)}M128 122L262 222M224 194L206 218M244 208L226 232${ring(276, 76, 26)}M260 98L190 196M214 164L232 178${ring(330, 206, 20)}M314 220L262 268M284 248L296 262M20 292H380`,
}
export const relief = (k: keyof typeof SCENES) => `<svg class="s-rel is-${k}" viewBox="0 0 400 310" aria-hidden="true">${cut(SCENES[k], 7)}</svg>`
