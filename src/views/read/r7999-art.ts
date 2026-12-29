// The paintings of SCP-7999: everything on the wall as Carteckan would lay it down, with a loaded brush and the colours of two worlds.
// Rust is the Keradids, blue is Sias. The edges are roughened by one filter (#r7999-b), which brush() puts on the page once.
const RUST = '#8a2a18', EMBER = '#cf5a25', BLUE = '#1f4690', PALE = '#f8e6c8', BARK = '#3b1b14', LEAF = '#5f7a34'
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const svg = (cls: string, box: string, inner: string, fit = 'xMidYMid meet') => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false"><g filter="url(#r7999-b)" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`
export const brush = () => `<svg width="0" height="0" class="w-defs" aria-hidden="true" focusable="false"><filter id="r7999-b" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></svg>`

const line = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
/** A Keradid looking to the right, feet at y 0, 140 tall. reach 0 to 1 lifts the arms to the front. */
function keradid(reach: number, c = RUST, light = EMBER, dark = BARK): string {
  const hx = 30 + 38 * reach, hy = -52 - 48 * reach
  return `${line('M-22 -44L-40 -22 -36 0M-14 -44L-18 -20 -10 0M-6 -46L8 -22 4 0M0 -50L20 -26 24 0', c, 5)}
    <path d="M2 -58C-16 -70 -52 -52 -62 -26C-42 -24 -14 -32 2 -46z" fill="${c}"/>${line('M-6 -56C-24 -58 -44 -46 -56 -30', light, 4)}
    ${line('M-2 -52C6 -66 10 -84 12 -100', c, 12)}<path d="M-12 -124C-4 -136 32 -138 42 -126C38 -110 26 -98 17 -94C8 -98 -6 -110 -12 -124z" fill="${c}"/>
    <ellipse cx="-3" cy="-122" rx="9" ry="8" fill="${light}"/><ellipse cx="33" cy="-123" rx="9" ry="8" fill="${light}"/><circle cx="0" cy="-122" r="3.500" fill="${dark}"/><circle cx="36" cy="-123" r="3.500" fill="${dark}"/>${line('M8 -134C4 -150 -4 -156 -12 -158M24 -134C28 -150 36 -156 46 -156', c, 3)}
    ${line(`M10 -84L${hx * 0.52} ${hy + 26 - 10 * reach}L${hx} ${hy}M${hx} ${hy}l10 -7M${hx} ${hy}l12 1M${hx} ${hy}l9 8`, light, 5)}`
}
/** Sias looking to the left, feet at y 0, 225 tall. */
function human(reach: number, c = BLUE, skin = PALE, hair = BARK): string {
  const hx = -26 - 42 * reach, hy = -96 - 4 * reach
  return `${line('M-8 -92L-12 -4M12 -92L16 -4', c, 17)}${line('M-12 -3H-24M16 -3H5', hair, 8)}<path d="M-20 -168C-10 -178 16 -178 26 -166C30 -140 26 -110 22 -86H-18C-22 -112 -24 -140 -20 -168z" fill="${c}"/>
    ${line('M22 -160C32 -140 34 -118 30 -98', c, 11)}<circle cx="0" cy="-200" r="23" fill="${skin}"/><path d="M-20 -192C-20 -174 -8 -168 4 -172C16 -176 24 -186 22 -198C16 -186 -4 -184 -20 -192z" fill="${hair}"/><path d="M-19 -212C-14 -230 20 -230 24 -204C18 -204 16 -212 10 -216C0 -218 -10 -216 -19 -212z" fill="${hair}"/><circle cx="-12" cy="-202" r="2.800" fill="${hair}"/>
    ${line(`M-12 -156L${hx * 0.6} ${hy - 26 + 14 * reach}L${hx} ${hy}`, c, 11)}${line(`M${hx} ${hy}l-9 -6M${hx} ${hy}l-12 -1M${hx} ${hy}l-10 5M${hx} ${hy}l-5 9`, skin, 4)}`
}
/** The two of them in one stretch of wall. k 1: as far as the wall goes; k 0: the hands touch. */
export const him = (k: number) => svg('w-k', '-70 -165 150 170', keradid(1 - k))
export const sias = (k: number) => svg('w-s', '-80 -235 120 240', human(1 - k))
export const ground = () => svg('w-line', '0 0 1200 14', line('M4 8C300 3 700 11 1196 6', BARK, 4), 'none')

const paw = (flip: string) => `<g transform="${flip}">${line('M-520 208C-300 196 -120 176 34 156', RUST, 30)}${line('M-520 200C-300 188 -120 168 20 150', EMBER, 6)}${line('M30 156C56 132 84 122 112 124M34 158C66 152 92 150 116 154M32 162C58 178 84 186 108 182', RUST, 17)}</g>`
/** The first screen: a bearded face pulled wide by two hands with three fingers each. */
export const face = () => svg('w-face', '0 0 720 300', `<path d="M360 22C450 22 486 74 492 112C526 112 580 116 618 138C628 150 626 166 612 174C578 192 530 196 494 192C482 250 430 286 360 286C290 286 238 250 226 192C190 196 142 192 108 174C94 166 92 150 102 138C140 116 194 112 228 112C234 74 270 22 360 22z" fill="${PALE}"/>
  <path d="M226 190C260 214 292 206 318 198C346 190 374 190 402 198C428 206 460 214 494 190C484 254 430 290 360 290C290 290 236 254 226 190z" fill="${BARK}"/><path d="M232 104C230 44 290 10 360 10C430 10 490 44 488 104C464 66 420 56 360 58C300 56 256 66 232 104z" fill="${BARK}"/>
  <ellipse cx="360" cy="222" rx="21" ry="15" fill="#a8462c"/><ellipse cx="306" cy="128" rx="17" ry="19" fill="#fffaf0"/><ellipse cx="414" cy="128" rx="17" ry="19" fill="#fffaf0"/><circle cx="306" cy="130" r="8" fill="${BLUE}"/><circle cx="414" cy="130" r="8" fill="${BLUE}"/>${line('M284 92C296 82 314 82 326 90M394 90C406 82 424 82 436 92', BARK, 8)}${line('M360 132C354 152 350 166 362 170', '#c98a5e', 6)}
  ${line('M196 126C178 128 160 132 146 140M524 126C542 128 560 132 574 140', '#d99c70', 5)}${paw('')}${paw('translate(720 0) scale(-1 1)')}`)
/** The hole: rings of paint round a place where the wall is another colour, and the message coming out of it. */
export const hole = () => svg('w-hole', '0 0 480 480', `${[214, 176, 142].map((r, i) => `<ellipse cx="240" cy="240" rx="${r}" ry="${r * 0.94}" fill="none" stroke="${[EMBER, RUST, BARK][i]}" stroke-width="${[9, 15, 24][i]}" stroke-dasharray="${[`70 26`, `240 18`, `900 1`][i]}"/>`).join('')}<circle cx="240" cy="240" r="124" fill="#f3c08d"/><circle cx="268" cy="220" r="54" fill="${PALE}"/><circle cx="196" cy="288" r="21" fill="${RUST}"/>${line('M184 284C194 278 202 280 212 286', EMBER, 5)}`)
export const oyster = () => svg('w-oyster', '0 0 420 330', `<path d="M40 176C40 250 120 312 214 312C306 312 386 252 384 180C330 214 100 214 40 176z" fill="${BARK}"/><path d="M58 186C96 246 150 290 214 292C280 290 336 246 368 190C300 214 130 214 58 186z" fill="${PALE}"/><path d="M40 168C26 70 116 16 212 16C312 16 398 76 384 170C330 128 100 126 40 168z" fill="${BARK}"/>${line('M212 24V120M150 32L166 124M276 32L262 124M94 58L122 134M332 60L306 136', '#7d5a3e', 6)}<circle cx="180" cy="196" r="29" fill="${BLUE}"/>${line('M164 188C176 182 188 192 196 186M168 206C178 200 186 208 194 204', LEAF, 7)}<circle cx="240" cy="200" r="23" fill="${RUST}"/>`)
export const apple = () => svg('w-apple', '0 0 200 260', `<path d="M100 92C70 66 26 82 28 132C30 184 66 218 100 204C134 218 170 184 172 132C174 82 130 66 100 92z" fill="${EMBER}"/>${line('M100 94C98 74 104 58 116 46', BARK, 8)}<path d="M112 62C130 40 154 42 166 50C152 70 130 74 112 62z" fill="${LEAF}"/>${line('M64 238H136M80 252H120', BARK, 5)}${line('M52 118C54 106 62 98 72 98', PALE, 7)}`)
/** An aeroplane by somebody who has only seen flying things with wings and legs. */
export const machine = () => svg('w-fly', '0 0 760 330', `<path d="M60 178C120 120 460 112 640 136C700 146 716 176 690 194C640 224 180 238 90 214C64 206 50 194 60 178z" fill="${PALE}"/><path d="M300 150C250 90 190 40 130 22C200 14 330 62 420 140z" fill="${BLUE}"/><path d="M330 212C290 262 240 302 180 318C270 316 380 272 450 208z" fill="${BLUE}"/><path d="M84 176C62 130 50 90 26 72C70 70 120 110 144 156z" fill="${BLUE}"/>${line('M250 160h1M300 156h1M350 153h1M400 151h1M450 151h1M500 152h1M550 154h1', BARK, 17)}<ellipse cx="646" cy="160" rx="18" ry="14" fill="${BARK}"/>${line('M420 226L428 262M520 218L532 252', BARK, 8)}`)
/** A street full: so many strokes that nobody counts them. */
export function crowd(): string {
  const d = dice(77), c = [BLUE, RUST, EMBER, BARK, LEAF, PALE]
  let p = ''
  for (let i = 0; i < 420; i++) { const r = Math.floor(i / 105), a = ((i % 105) + d() * 0.8) * 13.8 - 6, y = 96 + r * 44 + d() * 18, h = 21 + r * 5 + d() * 9; p += `<path d="M${a.toFixed(0)} ${y.toFixed(0)}v-${h.toFixed(0)}" stroke="${c[Math.floor(d() * 6)]}" stroke-width="${7 + r}"/><circle cx="${a.toFixed(0)}" cy="${(y - h - 9).toFixed(0)}" r="${4 + r * 0.7}" fill="${BARK}"/>` }
  return svg('w-crowd', '0 0 1440 290', p, 'xMidYMid slice')
}
export const leaf = () => svg('w-leaf', '0 0 520 420', `${line('M496 60C400 96 260 210 120 392', BARK, 9)}<path d="M300 178C292 120 330 60 404 34C400 66 420 84 452 86C440 140 390 182 300 178z" fill="${LEAF}"/><path d="M196 298C130 288 80 236 70 164C104 180 126 172 138 146C188 168 214 226 196 298z" fill="${LEAF}"/>${line('M300 178C340 150 366 120 392 70M196 298C174 250 146 214 100 190', '#41561f', 5)}<g transform="translate(246 226) rotate(-42) scale(.62)">${keradid(0.55, '#7c9a3c', '#c3cf6c')}</g>`)
export const church = () => svg('w-church', '0 0 520 560', `${[[70, 230, 40], [150, 120, 44], [250, 30, 52], [352, 110, 44], [434, 240, 38]].map(([a, y, w], i) => `<path d="M${a - w} 540C${a - w} ${y + 190} ${a - 14} ${y + 70} ${a} ${y}C${a + 14} ${y + 70} ${a + w} ${y + 190} ${a + w} 540z" fill="${i % 2 ? RUST : BARK}"/><circle cx="${a}" cy="${y - 8}" r="10" fill="${EMBER}"/>${[0, 1, 2, 3, 4].map((k) => line(`M${a - 6 - k * 3} ${y + 120 + k * 46}v24M${a + 8 + k * 3} ${y + 120 + k * 46}v24`, '#e9b98a', 6)).join('')}`).join('')}<path d="M190 540C190 440 220 400 250 390C282 400 314 440 314 540z" fill="#e9b98a"/>`)
/** The arm that got painted: one long stroke of blue, from side to side. */
export const stripe = () => svg('w-blue', '0 0 1440 190', `<path d="M-20 62C200 30 420 48 720 38S1240 20 1470 44L1466 132C1300 162 1120 142 880 156S300 170 -20 150z" fill="${BLUE}"/>${line('M-10 78C300 54 700 76 1450 58M-10 128C400 140 900 118 1450 116', '#2f5cb0', 5)}`, 'none')
export const portrait = () => svg('w-pic is-one', '0 0 300 360', `<path d="M8 8H292V352H8z" fill="#f6ead2"/><path d="M8 8H292V216C200 190 100 236 8 204z" fill="#a9c3cf"/><g transform="translate(150 326) scale(1.900)">${keradid(0.25)}</g>`)
export const mess = () => {
  const d = dice(31), c = [BLUE, EMBER, RUST, LEAF, '#e6b23a', BARK, '#7a4a8c']
  let p = ''
  for (let i = 0; i < 46; i++) { const a = 30 + d() * 210, y = 34 + d() * 270; p += line(`M${a.toFixed(0)} ${y.toFixed(0)}q${(d() * 70 - 20).toFixed(0)} ${(d() * 60 - 40).toFixed(0)} ${(d() * 60 - 12).toFixed(0)} ${(d() * 50 - 20).toFixed(0)}`, c[Math.floor(d() * 7)], 9 + d() * 16) }
  return svg('w-pic is-two', '0 0 300 360', `<path d="M8 8H292V352H8z" fill="#f6ead2"/>${p}`)
}
/** The steps of the dance, seen from above: his shoes, and three toes on top of each. */
export function steps(): string {
  let p = ''
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 - 0.5, foot = (dx: number) => `<g transform="translate(${dx} ${dx * 0.7})"><path d="M-13 -40C-16 -58 14 -60 14 -38C14 -16 10 0 8 16C6 32 -10 32 -11 16C-12 0 -12 -18 -13 -40z" fill="${BLUE}"/>${line('M0 -10L-9 -30M0 -10V-34M0 -10L9 -29', EMBER, 7)}</g>`; p += `<g transform="translate(${(300 + Math.cos(a) * 218).toFixed(0)} ${(300 + Math.sin(a) * 218).toFixed(0)}) rotate(${((a * 180) / Math.PI + 180).toFixed(0)}) scale(${i % 2 ? 0.94 : 1.040})">${foot(-20)}${foot(20)}</g>` }
  return svg('w-steps', '0 0 600 600', p)
}
/** Nest: white sand, water, plants that go black in the middle, a sun that fills the sky, and one blue dot. */
export function nest(): string {
  const plant = (a: number, y: number, s: number) => `<g transform="translate(${a} ${y}) scale(${s})">${[-74, -46, -18, 14, 42, 70].map((r, i) => `<g transform="rotate(${r})"><path d="M0 6C-24 -40 -20 -96 0 -132C20 -96 24 -40 0 6z" fill="${i % 2 ? '#c4461f' : '#7c1c1a'}"/><path d="M0 6C-13 -20 -11 -50 0 -72C11 -50 13 -20 0 6z" fill="#1d0d0d"/></g>`).join('')}</g>`
  return svg('w-nest', '0 0 1440 620', `<path d="M-10 -10H1450V640H-10z" fill="#eba06c"/><path d="M-10 -10H1450V150C1000 210 500 130 -10 190z" fill="#d97b52"/><circle cx="560" cy="300" r="212" fill="#fbeed2"/><path d="M-10 356C300 344 900 366 1450 350V470H-10z" fill="#5c7f8f"/>${line('M60 392H320M420 410H760M900 388H1240M180 432H400M1010 424H1320', '#a9c3c6', 5)}<path d="M-10 452C300 420 700 476 1450 436V640H-10z" fill="#fdf6e6"/>
    <circle cx="872" cy="116" r="46" fill="#24203a"/><circle cx="872" cy="116" r="46" fill="none" stroke="${PALE}" stroke-width="5"/><circle cx="876" cy="114" r="10" fill="#5fa0e6"/>${plant(130, 560, 1.35)}${plant(330, 606, 0.9)}${plant(1290, 560, 1.4)}${plant(1100, 604, 0.95)}${plant(420, 520, 0.6)}${plant(1010, 520, 0.56)}`, 'xMidYMid slice')
}
/** Eight of them. That is everybody. */
export const eight = () => svg('w-eight', '0 0 1160 170', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<g transform="translate(${88 + i * 142} 164) scale(${i === 7 ? 0.84 : 0.96 + (i % 3) * 0.05})">${keradid(0.1 + (i % 4) * 0.08, i === 7 ? RUST : '#5f3a2c', i === 7 ? EMBER : '#a8765a')}</g>`).join(''))
/** Three hundred and forty-five eggs: count them. */
export function eggs(): string {
  const d = dice(345), g = ['#6f8a3f', '#7f9a4a', '#5f7a36']
  let p = ''
  for (let i = 0; i < 345; i++) { const r = Math.floor(i / 23), a = 32 + (i % 23) * 49 + (r % 2) * 24 + d() * 9, y = 34 + r * 33 + d() * 7; p += `<g transform="translate(${a.toFixed(0)} ${y.toFixed(0)}) rotate(${(d() * 40 - 20).toFixed(0)})" class="w-egg"><ellipse rx="14" ry="19" fill="${g[Math.floor(d() * 3)]}"/><path d="M-6 -6h1M5 3h1M-2 9h1" stroke="#34491c" stroke-width="${(5 + d() * 3).toFixed(1)}"/></g>` }
  return svg('w-eggs', '0 0 1170 530', p)
}
export const tools = () => svg('w-tools', '0 0 520 260', `${line('M30 70L330 34', '#b5793f', 13)}<path d="M330 22L398 10C414 14 412 34 398 40L334 46z" fill="${BLUE}"/>${line('M40 126L320 112', '#7a4a28', 11)}<path d="M318 101L380 100C398 104 398 118 380 122L320 124z" fill="${EMBER}"/>${line('M56 178L300 184', '#b5793f', 9)}<path d="M298 176L346 178C360 182 358 190 346 192L298 194z" fill="${LEAF}"/>${[[90, BLUE], [170, RUST], [250, '#e6b23a'], [330, LEAF], [410, PALE]].map(([a, c]) => `<ellipse cx="${a}" cy="230" rx="31" ry="20" fill="${c}"/>`).join('')}`)
/** What Carteckan painted in the cave: stars, and two who look at each other. */
export function stars(): string {
  const d = dice(12)
  let p = ''
  for (let i = 0; i < 150; i++) { const a = 40 + d() * 1360, y = 40 + d() * 470, r = 2 + d() * d() * 9; if (a > 440 && a < 960 && y > 170) continue; p += r > 6 ? line(`M${a - r * 1.6} ${y}h${r * 3.2}M${a} ${y - r * 1.6}v${r * 3.2}`, '#ffe9b0', 5) : `<circle cx="${a.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${i % 5 ? '#fbf0d6' : '#8fb7ee'}"/>` }
  return svg('w-stars', '0 0 1440 620', `<path d="M14 40C200 4 420 34 720 18S1260 10 1424 44C1440 200 1410 420 1428 590C1200 616 900 584 640 606S180 590 18 604C-2 420 34 200 14 40z" fill="#1b1f4a"/><path d="M60 330C300 180 620 360 860 230S1260 180 1400 120C1390 260 1200 330 960 360S400 470 60 420z" fill="#34356f"/>${p}<path d="M18 604C20 560 16 550 20 530C300 480 520 520 720 540S1180 500 1426 528L1428 592C1200 616 900 584 640 606S180 590 18 604z" fill="#0f1230"/>
    <g transform="translate(560 532) scale(1.500)">${keradid(0.2, '#f08a4a', '#ffd9a0', '#2a1020')}</g><g transform="translate(890 530) scale(1.500)">${human(0.1, '#7fb0f2', '#fbe6c8', '#9a5f3c')}</g>`, 'xMidYMid slice')
}
/** The last of the blue, dragged down the bare wall until the brush is dry. */
export const trail = () => svg('w-trail', '0 0 200 1800', `<path d="M88 0C60 180 128 330 104 520S76 860 100 1060S116 1400 102 1790C98 1400 88 1240 82 1060S52 700 78 520S28 200 56 0z" fill="${BLUE}"/>${line('M70 40C50 220 104 340 88 540S62 860 90 1080', '#3f6cc0', 5)}`, 'none')
export const alone = () => svg('w-alone', '-70 -165 150 170', keradid(0.7))
