// Drawings of SCP-3199. Nothing here is copied from the picture of the article: a bald head seen from the side, eyes shut, and a neck wrung like cloth.
const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646
const f = (n: number) => +n.toFixed(1)

type P = [number, number]
/** Points along a chain of cubic curves, with the direction at each one. */
function along(c: P[], each: number): { x: number; y: number; a: number }[] {
  const out: { x: number; y: number; a: number }[] = []
  for (let k = 0; k + 3 < c.length; k += 3) for (let i = 0; i < each; i++) {
    const t = i / each, u = 1 - t, [a, b, d, e] = [c[k], c[k + 1], c[k + 2], c[k + 3]]
    const at = (j: 0 | 1) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * d[j] + t * t * t * e[j]
    const to = (j: 0 | 1) => 3 * u * u * (b[j] - a[j]) + 6 * u * t * (d[j] - b[j]) + 3 * t * t * (e[j] - d[j])
    out.push({ x: at(0), y: at(1), a: Math.atan2(to(1), to(0)) })
  }
  return out
}
const path = (c: P[]) => `M${c[0].join(' ')}` + Array.from({ length: (c.length - 1) / 3 }, (_, i) => `C${c.slice(i * 3 + 1, i * 3 + 4).map((p) => p.join(' ')).join(' ')}`).join('')

/** The mouth is at the left: the egg of the first line ends at x 135, y 150, and is 118 tall. The neck leaves by the right. */
export const BEAST = { x: 135, y: 150, egg: 118, w: 1000, h: 1000 }
export function beast(): string {
  const neck: P[] = [[330, 150], [450, 160], [560, 110], [680, 170], [840, 250], [820, 420], [730, 520], [640, 620], [690, 800], [1010, 900]]
  const line = path(neck), r = seeded(41)
  // each fold goes round the neck on the slant, as in a wrung cloth
  const folds = along(neck, 15).slice(2).map((p) => {
    const w = 58, nx = -Math.sin(p.a), ny = Math.cos(p.a), tx = Math.cos(p.a), ty = Math.sin(p.a), s = 20 + r() * 14
    return `M${f(p.x - nx * w - tx * s)} ${f(p.y - ny * w - ty * s)}Q${f(p.x + tx * 14)} ${f(p.y + ty * 14)} ${f(p.x + nx * w + tx * s)} ${f(p.y + ny * w + ty * s)}`
  }).join('')
  const head = 'M26 96C28 82 44 74 62 66 78 58 92 54 112 50 128 44 138 30 160 18 192 -2 232 -14 272 -10 340 -4 396 40 408 108 414 160 400 214 344 236 300 254 250 262 196 262 140 264 86 256 58 238 42 228 34 214 40 206 48 198 62 204 78 208 112 214 134 198 150 152 134 104 108 86 78 90 52 94 30 108 26 96Z'
  return `<svg class="k-beast" viewBox="0 0 ${BEAST.w} ${BEAST.h}" aria-hidden="true" focusable="false">
    <defs><linearGradient id="k3199s" x1="0" y1="0" x2="0" y2="1"><stop class="g-lit" offset="0"/><stop class="g-skin" offset="0.42"/><stop class="g-low" offset="1"/></linearGradient><clipPath id="k3199h"><path d="${head}"/></clipPath></defs>
    <path class="b-in" d="M64 92C108 84 140 104 156 152 140 200 112 214 70 208 116 190 118 112 64 92Z"/>
    <g fill="none" stroke-linecap="butt"><path class="b-dark" d="${line}" stroke-width="160"/><path class="b-low" d="${line}" stroke-width="152"/><path class="b-skin" d="${line}" stroke-width="112" transform="translate(-4 -14)"/><path class="b-lit" d="${line}" stroke-width="44" transform="translate(-8 -34)"/><path class="b-fold" d="${folds}"/></g>
    <path class="b-comb" d="M112 252C104 282 112 308 128 310 144 308 146 280 142 258ZM154 260C150 284 158 300 170 300 182 298 184 276 180 260Z"/>
    <path class="b-head" d="${head}"/>
    <g clip-path="url(#k3199h)"><path class="b-shade" d="M30 262C120 236 180 214 214 176 250 200 330 206 420 150L430 280H30ZM160 74C176 60 214 58 250 72 246 100 226 118 196 118 174 112 160 96 160 74Z"/><path class="b-glow" d="M172 26C214 2 286 0 344 40 300 26 226 28 180 48ZM40 90C62 74 86 66 110 62 92 78 66 84 40 90Z"/></g>
    <path class="b-ear" d="M312 92C340 76 372 92 370 126 368 158 346 184 326 180 312 176 318 156 308 140 300 122 298 102 312 92Z"/><path class="b-fold" d="M322 106C342 98 356 110 354 130 352 146 344 158 334 162M330 122C340 122 342 132 334 142"/>
    <path class="b-fold" d="M150 152C176 150 190 138 200 126M152 164C180 178 206 182 236 170M146 136C156 116 160 102 158 88M122 208C140 214 158 208 170 196M60 238C100 246 150 244 188 232M214 226C250 232 290 224 318 204M116 58C126 66 132 74 136 86"/>
    <path class="b-eye" d="M174 98C190 104 214 105 238 95"/><path class="b-fold" d="M178 94C194 86 216 84 236 90"/><path class="b-fold" d="M166 74C186 62 212 60 238 72M172 62C192 50 216 50 240 58M242 92L266 82M244 98L270 98M242 104L262 114M168 96L156 88M168 104L154 106M184 114C200 120 216 118 230 110"/>
    <path class="b-nose" d="M74 72C82 66 92 66 98 70 92 76 82 78 74 72Z"/>
    <path class="b-wet" d="M196 8C240 -4 296 4 336 28M50 220C84 232 122 234 156 228"/>
  </svg>`
}

/** Tree tops against the night, and the shack: a chicken coop far too big. */
export function wood(): string {
  const r = seeded(77)
  let far = 'M0 260', near = 'M0 300'
  for (let x = 0; x <= 1600; x += 34) far += `L${x} ${f(120 + r() * 70)}L${x + 17} ${f(176 + r() * 30)}`
  for (let x = 0; x <= 1600; x += 52) if (x < 960 || x > 1330) near += `L${x} ${f(130 + r() * 90)}L${x + 26} ${f(222 + r() * 24)}`
  else near += `L${x} 262L${x + 26} 264`
  const planks = Array.from({ length: 13 }, (_, i) => `M${1012 + i * 21} ${f(168 + r() * 6)}V268`).join('')
  return `<svg class="k-wood" viewBox="0 0 1600 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false"><path class="w-far" d="${far}L1600 300H0Z"/><path class="w-near" d="${near}L1600 300H0Z"/>
    <path class="w-hut" d="M984 172L1004 118 1290 96 1322 160 1290 164V276H1006V172Z"/><path class="w-gap" d="${planks}"/><path class="w-hole" d="M1110 276V206Q1132 186 1154 206V276Z"/><path class="w-hut" d="M1102 282L1060 300H1088L1128 282Z"/></svg>`
}

/** Nineteen pages of cubes and of something like the animal, as a child would draw them. One drawing for each page. */
export function doodles(): string {
  const r = seeded(19), j = (n: number) => f(n + (r() - 0.5) * 7)
  const cube = () => `M${j(22)} ${j(40)}L${j(66)} ${j(38)}L${j(68)} ${j(82)}L${j(20)} ${j(84)}L${j(22)} ${j(38)}L${j(42)} ${j(20)}L${j(88)} ${j(20)}L${j(66)} ${j(40)}M${j(88)} ${j(20)}L${j(86)} ${j(62)}L${j(67)} ${j(82)}${r() > 0.5 ? `M${j(26)} ${j(76)}L${j(60)} ${j(46)}M${j(30)} ${j(82)}L${j(64)} ${j(56)}` : ''}`
  const it = () => `M${j(56)} ${j(62)}C${j(30)} ${j(56)} ${j(28)} ${j(92)} ${j(54)} ${j(88)}C${j(82)} ${j(88)} ${j(80)} ${j(58)} ${j(56)} ${j(62)}M${j(56)} ${j(62)}C${j(76)} ${j(48)} ${j(34)} ${j(44)} ${j(50)} ${j(28)}M${j(50)} ${j(28)}C${j(34)} ${j(26)} ${j(36)} ${j(8)} ${j(52)} ${j(10)}C${j(68)} ${j(10)} ${j(66)} ${j(30)} ${j(50)} ${j(28)}M46 17l1 2M57 17l1 2M${j(48)} ${j(88)}L${j(44)} 102M${j(62)} ${j(88)}L${j(66)} 102`
  return `<div class="k-nineteen" aria-hidden="true">${Array.from({ length: 19 }, (_, i) => `<svg viewBox="0 0 106 106" focusable="false"><path d="${[3, 8, 12, 17].includes(i) ? it() : cube()}"/></svg>`).join('')}</div>`
}

/** What is left of the egg after the press. Drawn inside a gap of w by h. */
export function shards(w: number, h: number, ash = false): string {
  const r = seeded(ash ? 5 : 23), n = Math.max(5, Math.round(w / (ash ? 11 : h * 0.5)))
  const one = (i: number) => {
    const x = (i + 0.2 + r() * 0.6) * (w / n), s = ash ? 1.6 + r() * 1.8 : h * (0.13 + r() * 0.16), y = ash ? h * (0.55 + r() * 0.35) : h * (0.3 + r() * 0.5), a = r() * 6.3
    return `M${[0, 1, 2, 3].map((k) => { const b = a + k * 1.57 + r() * 0.7, d = s * (0.7 + r() * 0.5); return `${f(x + Math.cos(b) * d)} ${f(y + Math.sin(b) * d)}` }).join('L')}Z`
  }
  return `<svg width="${f(w)}" height="${f(h)}" focusable="false"><path d="${Array.from({ length: n }, (_, i) => one(i)).join('')}"/></svg>`
}

/** The same, with few eggs: three pieces of shell apart from each other, and one low heap of ash. No specks. */
export function left(w: number, h: number, ash: boolean): string {
  const piece = (x: number, s: number, a: number) => `<path transform="translate(${f(x)} ${f(h * 0.5)}) rotate(${a}) scale(${f(s)})" d="M-0.62 0.2C-0.6 -0.3 -0.2 -0.56 0.24 -0.5L0.1 -0.2 0.4 -0.12 0.26 0.14 0.6 0.24C0.3 0.42 -0.34 0.44 -0.62 0.2Z"/>`
  const heap = `<path d="M0 ${f(h * 0.86)}C${f(w * 0.2)} ${f(h * 0.84)} ${f(w * 0.26)} ${f(h * 0.5)} ${f(w * 0.44)} ${f(h * 0.5)}S${f(w * 0.72)} ${f(h * 0.82)} ${f(w)} ${f(h * 0.86)}Z"/>`
  return `<svg width="${f(w)}" height="${f(h)}" focusable="false">${ash ? heap : piece(h * 0.7, h * 1.05, -8) + piece(h * 2.6, h * 0.7, 150) + piece(h * 4.2, h * 0.86, 24)}</svg>`
}

/** The end of the house with few eggs: the floor of a room empty for twenty years, the light of its window, thread from a spool, and one egg. */
export function room(): string {
  const joint = (x: number, y0: number, y1: number) => `M${x} ${y0}L${f(1290 + (x - 1290) * (1 + (y1 - y0) / 760))} ${y1}`
  return `<svg class="k-room" viewBox="0 0 1600 360" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="k3199f" x1="0" y1="0" x2="0" y2="1"><stop class="r-far" offset="0"/><stop class="r-near" offset="1"/></linearGradient><linearGradient id="k3199b" x1="0" y1="0" x2="0" y2="1"><stop class="r-sun" offset="0.05" stop-opacity="0"/><stop class="r-sun" offset="0.8"/></linearGradient>
    <radialGradient id="k3199e" cx="0.36" cy="0.26" r="0.86"><stop class="r-e1" offset="0.05"/><stop class="r-e2" offset="0.42"/><stop class="r-e3" offset="1"/></radialGradient></defs>
    <path fill="url(#k3199b)" d="M1064 0H1140L1172 138H1096ZM1154 0H1230L1262 138H1186Z"/>
    <path class="r-skirt" d="M0 138H1600V166H0Z"/><path class="r-edge" d="M0 138H1600V143H0Z"/><path class="r-lit" d="M1096 138H1262L1268 166H1102Z"/>
    <path fill="url(#k3199f)" d="M0 166H1600V360H0Z"/>
    <path class="r-board" d="M300 166H980L987 204H300ZM640 204H1180V262H586ZM0 262H120L0 300ZM900 262H1600V360H850Z"/>
    <path class="r-joint" d="M0 204H1600M0 262H1600${joint(300, 166, 204)}${joint(980, 166, 204)}${joint(1470, 166, 204)}${joint(640, 204, 262)}${joint(1180, 204, 262)}${joint(120, 262, 360)}${joint(900, 262, 360)}"/>
    <path class="r-pool" d="M1102 166H1268L1390 322H1160Z"/><path class="r-gapline" d="M1178 166H1192L1284 322H1264Z"/>
    <path class="r-shade" d="M1290 330C1290 300 1370 286 1440 292 1510 298 1552 312 1552 326 1552 344 1500 350 1430 350 1350 352 1290 348 1290 330Z"/>
    <path class="r-thread" d="M1132 296C1146 322 1178 336 1208 325 1236 314 1224 292 1203 300 1180 310 1210 346 1300 326"/>
    <path fill="url(#k3199e)" d="M1344 118C1398 118 1436 196 1436 254 1436 308 1398 340 1344 340 1290 340 1252 308 1252 254 1252 196 1290 118 1344 118Z"/>
    <g transform="translate(66 0)"><path class="r-shade" d="M1018 302C1040 294 1120 296 1128 304 1120 314 1040 316 1018 302Z"/><path class="r-wood" d="M1012 246H1070V256H1012ZM1012 296H1070V306H1012Z"/><path class="r-reel" d="M1020 256H1062V296H1020Z"/><path class="r-reel2" d="M1048 256H1062V296H1048Z"/></g>
  </svg>`
}

/** What stood up to everything, with few eggs: one egg on the bed of the press, a thick plate of steel with its two bolts. */
export function bed(): string {
  return `<svg class="k-one" viewBox="0 0 440 560" aria-hidden="true" focusable="false">
    <defs><radialGradient id="k3199o" cx="0.36" cy="0.24" r="0.88"><stop class="o-1" offset="0.05"/><stop class="o-2" offset="0.45"/><stop class="o-3" offset="1"/></radialGradient></defs>
    <path class="o-under" d="M-26 540C-10 528 440 524 500 536 520 548 470 562 260 562 70 562-30 556-26 540Z"/><path class="o-top" d="M44 428H396L440 500H0Z"/><path class="o-front" d="M0 500H440V540H0Z"/><path class="o-rim" d="M0 500H440V505H0Z"/><path class="o-bolt" d="M30 514H48L53 522 48 530H30L25 522ZM392 514H410L415 522 410 530H392L387 522Z"/><path class="o-worn" d="M66 440L100 440 92 452 56 452ZM20 505H420V508H20Z"/>
    <path class="o-shade" d="M176 466C196 446 300 438 372 446 412 452 410 474 372 482 300 492 186 490 176 466Z"/>
    <path class="k-whole" fill="url(#k3199o)" d="M214 20C304 20 366 172 366 290 366 402 302 476 214 476 126 476 62 402 62 290 62 172 124 20 214 20Z"/>
  </svg>`
}

/** The animal in the resin: only its shadow, folded over itself, still. The neck goes round the body and the head ends on its own back. */
export function shadow(): string {
  return `<svg class="k-shadow" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><g class="s-line" stroke-linecap="round" stroke-linejoin="round">
    <path stroke-width="190" d="M400 470C470 540 600 500 610 380"/><path stroke-width="66" d="M620 360C650 250 580 190 480 200 330 214 240 330 262 450 280 560 400 640 540 632 690 622 790 520 780 390 774 300 730 240 676 214"/>
    <path stroke-width="46" d="M380 480C300 420 330 330 420 330L520 300M560 500C660 520 700 470 690 400L660 330"/><path stroke-width="13" d="M520 300L560 280M520 300L564 304M520 300L552 326M660 330L640 296M660 330L664 290M660 330L690 300"/></g>
    <path class="s-fill" d="M716 196C690 150 640 110 580 108 530 106 500 126 486 150L446 160C430 166 434 178 450 180L500 182 456 196C446 204 456 214 470 212 530 214 560 236 610 246 670 256 730 240 716 196Z"/></svg>`
}
