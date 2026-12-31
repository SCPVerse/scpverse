// The drawings of SCP-1471: words written with a finger on a steamed mirror. The finger takes the steam away, so each stroke is
// a window on what the glass reflects: the bathroom, and the figure, nearer each time. Drawn only from what the file says:
// large, shaped like a person, a skull like a dog's, black hair.

/** One finger stroke after another. Small letters stand from 0 to 60, tall ones begin at -40. The number is how far the hand moves on. */
const G: Record<string, [string, number]> = {
  a: ['M44 12C30-4 4 4 4 32C4 58 30 66 44 44M46 4L46 50Q47 60 55 59', 66], c: ['M44 12C30-4 4 2 4 31C4 62 32 66 46 48', 58], d: ['M44 14C30-4 4 4 4 32C4 60 32 66 45 44M46-40L46 60', 64],
  e: ['M6 33L46 28C46 8 34 0 24 2C8 4 4 20 5 34C7 60 32 66 47 48', 60], h: ['M6-40L6 60M6 26C14 2 44-4 44 24L45 60', 62], i: ['M6 6L7 60M6-19L6.500-18', 22], l: ['M6-40L6 48Q8 62 19 58', 30],
  m: ['M6 6L7 60M6 24C12 0 36-2 36 24L36 60M36 24C42 0 68-2 68 24L69 60', 86], n: ['M6 6L7 60M6 26C14 0 44-2 44 24L45 60', 62], o: ['M27 2C8 2 4 18 4 32C4 52 14 61 27 60C42 59 50 46 48 28C46 10 38 1 22 4', 62],
  p: ['M6 6L8 98M6 22C16-4 48 0 48 30C48 62 16 68 7 46', 62], q: ['M44 14C30-4 4 4 4 32C4 60 32 66 45 44M46 4L46 96L57 87', 66], r: ['M6 6L7 60M6 28C10 10 22 0 37 7', 44], s: ['M40 10C30-2 8 0 8 16C8 32 42 28 42 44C42 64 14 64 4 50', 56],
  t: ['M20-26L20 46Q21 62 38 58M2 7L38 4', 48], u: ['M6 5L6 36C6 66 40 66 45 36M45 4L46 60', 62], v: ['M4 5L24 60L44 2', 54], w: ['M4 5L18 60L34 16L50 60L65 2', 76], y: ['M5 5L26 50M47 4L21 90Q16 100 6 95', 56], 'ê': ['M6 33L46 28C46 8 34 0 24 2C8 4 4 20 5 34C7 60 32 66 47 48M12-16L26-32L39-15', 60],
  '?': ['M6-18C10-44 46-44 44-16C42 4 24 8 24 30M24 56L24.500 57', 56], ' ': ['', 34],
  0: ['M31-37C8-38 4-10 4 12C4 42 14 61 31 60C50 58 56 34 54 8C52-20 46-38 26-36', 70], 2: ['M6-20C10-46 50-44 48-14C46 10 16 34 4 58L55 55', 68], 4: ['M34-38L4 26L58 23M42-4L43 62', 72],
  7: ['M4-35L52-38C40-6 28 26 24 62', 62], 8: ['M46-28C34-46 8-40 10-20C12 2 52 8 50 36C48 66 8 66 6 38C5 12 50 4 46-26', 66], 9: ['M48-14C42-44 6-42 6-12C6 14 40 18 48-8L49-30M49-14C50 16 46 40 34 62', 66],
}

/** The figure, from the chest up, 600 wide and 900 high. The skull is seen three quarters on: a long muzzle, no eyes, no ears. */
export const figure = `<path class="g-body" d="M210 520C130 548 40 574 6 650C-30 730 -40 820 -46 900V2200H646V900C640 820 632 726 596 650C560 578 470 548 392 520z"/>
<path class="g-hair" d="M330 34C290 22 236 50 214 104C196 150 206 190 190 240C176 300 150 330 154 390L128 360C124 430 132 470 112 540L160 500C150 570 160 610 146 690L200 600C206 660 228 690 226 760L272 640C290 700 316 730 322 800L356 650C384 700 410 720 424 780L440 640C470 670 494 700 516 736L506 600C536 620 560 640 584 652C556 590 566 560 548 500L590 520C556 460 560 410 540 360L572 366C534 310 540 250 520 200C500 110 430 40 330 34z"/>
<path class="g-jaw" d="M404 326C432 344 436 376 414 396C360 430 250 462 168 480C140 486 116 478 112 458C160 440 280 410 338 376z"/>
<path class="g-bone" d="M352 88C416 82 466 124 470 186C474 238 456 292 420 334C392 352 350 352 322 372C274 402 190 430 128 438C98 440 82 422 80 398C78 374 84 358 98 344C140 300 186 268 220 226C232 206 236 180 250 152C272 112 308 92 352 88z"/>
<path class="g-half" d="M470 186C474 238 456 292 420 334C392 352 350 352 322 372C274 402 190 430 128 438C98 440 82 422 80 398C130 404 210 372 262 338C300 312 340 318 380 296C430 268 446 220 470 186z"/>
<path class="g-hole" d="M262 214C268 178 312 166 338 190C360 212 350 254 318 266C284 278 256 250 262 214zM232 214C236 196 242 186 250 180C246 200 246 222 250 240C240 240 230 230 232 214zM372 296C388 262 412 246 436 246C432 276 414 304 390 314C378 316 370 306 372 296zM86 372C96 352 116 348 126 356C124 374 108 386 92 386C86 384 84 378 86 372z"/>
<path class="g-seam" d="M350 90C356 120 392 130 398 162C402 186 430 190 440 214M246 262C214 296 180 318 148 332M270 292C250 318 220 336 196 346"/>
<path class="g-tooth" d="M112 436C112 460 118 478 128 492C138 474 146 456 146 432zM166 428L176 450L188 424zM196 422L208 444L222 414zM230 412L244 434L260 402zM268 398L282 418L298 384zM92 430L98 444L106 436z"/><path class="g-tooth" d="M150 480C146 462 148 450 154 440C162 452 168 464 172 478z"/>
<path class="g-lock" d="M330 34C392 40 430 84 436 128C404 92 372 78 338 82C300 88 262 118 244 166C232 206 240 250 214 300C210 250 204 220 214 170C222 100 270 40 330 34zM404 100C460 150 486 220 470 300C462 370 480 420 460 500C440 420 446 380 440 330C452 250 446 170 404 100z"/>
<path class="g-shine" d="M196 330C184 400 190 440 178 510M500 260C510 340 498 400 514 470M250 86C232 110 224 140 224 176M462 116C490 150 502 190 504 226M392 470C400 540 392 580 404 640M300 500C296 560 310 600 306 660"/>`

/** The bathroom behind whoever writes: tiles and the frame of a door. */
const room = (w: number, h: number, id: string) => `<defs><pattern id="g-t${id}" width="74" height="74" patternUnits="userSpaceOnUse"><rect class="g-tile" width="74" height="74"/><path class="g-grout" d="M0 0H74M0 0V74"/></pattern></defs><rect x="-60" y="-120" width="${w + 120}" height="${h + 240}" fill="url(#g-t${id})"/>`

/** A few strokes run down at their ends, as water does. Each one: where it starts, and how long it is. */
const run = ([a, b, n]: number[]) => `<path class="g-run" d="M${a} ${b}V${b + n}"/><circle class="g-bead" cx="${a}" cy="${b + n}" r="4.500"/>`

/** `see`: where the figure stands in this window (x, y, size). `runs`: the drops. */
export function finger(word: string, id: string, see: [number, number, number], runs: number[][] = []): string {
  let at = 14
  const d = [...word].map((c) => { const [p, n] = G[c]; const g = p && `<path d="${p}" transform="translate(${at} ${50 + ((at * 7) % 5) - 2})"/>`; at += n; return g }).join('')
  const w = at + 6
  return `<svg class="g-w" viewBox="0 -4 ${w} 168" style="--r:${w}" aria-hidden="true"><mask id="g-m${id}" maskUnits="userSpaceOnUse" x="0" y="-4" width="${w}" height="168"><g class="g-cut">${d}${runs.map(run).join('')}</g></mask>
<mask id="g-n${id}" maskUnits="userSpaceOnUse" x="-10" y="-14" width="${w + 20}" height="190"><rect class="g-all" x="-10" y="-14" width="${w + 20}" height="190"/><g class="g-core">${d}${runs.map(run).join('')}</g></mask>
<g class="g-rim">${d}</g><g mask="url(#g-m${id})">${room(w, 160, id)}<g transform="translate(${see[0]} ${see[1]}) scale(${see[2]})">${figure}</g></g><g mask="url(#g-n${id})"><g class="g-line">${d}${runs.map(run).join('')}</g></g></svg>`
}

/** Wiped with the palm: the first time all the pieces are seen together. */
export const wiped = () => `<svg class="g-palm" viewBox="0 0 640 700" aria-hidden="true"><clipPath id="g-pc"><path d="M96 88C150 28 236 52 300 30C388 4 500 20 556 86C616 156 596 236 612 312C632 408 606 520 548 590C478 672 372 648 292 668C200 690 104 660 60 580C16 500 44 420 32 330C22 238 36 154 96 88z"/></clipPath>
<path class="g-edge" d="M96 88C150 28 236 52 300 30C388 4 500 20 556 86C616 156 596 236 612 312C632 408 606 520 548 590C478 672 372 648 292 668C200 690 104 660 60 580C16 500 44 420 32 330C22 238 36 154 96 88z"/>
<g clip-path="url(#g-pc)">${room(640, 700, 'p')}<path class="g-door" d="M430 -20H640V720H430z"/><path class="g-door2" d="M452 0H640V720H452z"/><g transform="translate(596 96) scale(-.84 .84)">${figure}</g><path class="g-streak" d="M60 200C200 130 400 120 590 190M46 330C200 250 420 250 606 320M60 480C220 390 420 400 590 460"/></g></svg>`

/** The end: no steam left. The figure has a finger on its own side of the glass, at the end of a sign nobody here wrote. */
export const clear = () => `<svg class="g-clear" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${room(1440, 900, 'c')}<path class="g-door" d="M1040 0h330v900h-330z"/><path class="g-door2" d="M1068 30h274v870h-274z"/>
<g transform="translate(412 60)">${figure}</g>
<path class="g-arm" d="M1032 930C1034 870 1016 820 984 788"/><path class="g-hand" d="M968 786C950 768 934 736 912 704M986 762C968 746 952 752 952 768M1000 776C990 758 972 760 968 778M958 794C940 788 936 776 944 766"/>
<g class="g-sign"><path d="M478 636L462 800M524 630L512 806M572 640L562 706"/><path d="M742 676C704 622 624 640 612 704C602 768 660 806 712 780C752 758 746 706 708 700C676 696 662 726 674 746"/><path d="M596 846C700 800 850 806 908 694"/></g></svg>`
