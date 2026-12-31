// SCP-105: what is drawn in the visiting room. Iris at the table, the camera, the envelope, the box of the safe, and
// the two photos that do not come from the room next door. Iris and the photo share one sheet of 760 by 860, so her
// arm always meets the edge of the picture, on any screen.
type G2 = CanvasRenderingContext2D
export const SHEET = { w: 760, h: 860 }
/** The photo in her hand, on that sheet: the white card, and the picture in it. */
export const CARD = { x: 24, y: 372, w: 368, h: 440 }
export const PIC = { x: 48, y: 396, s: 320 }

const SK = '#e8b792'
const SKD = '#c98d68'
const HA = '#8b5a2d'
const HAL = '#b47c44'
const HAD = '#5f3a1b'
const WO = '#2e6a86'
const WOD = '#1f4d64'
const WOL = '#427f9b'

/** Behind the photo: her body, her head and the arm that holds the card. */
export const IRIS = `<defs>
  <linearGradient id="i-face" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#f1c7a4"/><stop offset=".55" stop-color="${SK}"/><stop offset="1" stop-color="#d09a74"/></linearGradient>
  <linearGradient id="i-wool" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${WOL}"/><stop offset=".45" stop-color="${WO}"/><stop offset="1" stop-color="${WOD}"/></linearGradient>
  <linearGradient id="i-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c08a4e"/><stop offset=".5" stop-color="${HA}"/><stop offset="1" stop-color="${HAD}"/></linearGradient></defs>
  <g class="i-body">
    <path d="M590 176C634 196 640 262 622 318C612 348 596 366 580 372L566 250Z" fill="${HAD}"/>
    <path d="M482 344C500 384 522 402 546 404C572 402 596 380 612 342L590 320H500Z" fill="#f6ecd8"/><path d="M500 356C514 380 530 390 546 392C564 390 582 374 594 350" fill="none" stroke="#d3c3a2" stroke-width="3"/>
    <path d="M512 262C514 300 510 322 488 340L540 392L604 344C586 330 582 300 584 256Z" fill="${SKD}"/>
    <path d="M512 270C524 292 556 296 582 272L584 300C566 322 530 322 511 304Z" fill="#b47a57" opacity=".7"/>
    <path d="M488 336C458 348 424 360 408 398C414 480 430 600 424 740H694C692 600 700 480 708 408C692 374 650 352 606 338C594 372 566 392 544 394C520 392 496 366 488 336Z" fill="url(#i-wool)"/>
    <path d="M488 336C478 340 470 343 466 345C476 386 512 414 546 416C584 414 620 388 630 346C622 343 614 340 606 338C594 372 566 392 544 394C520 392 496 366 488 336Z" fill="${WOL}"/>
    <path d="M478 350C492 382 518 402 546 404M618 348C606 378 580 400 552 404" fill="none" stroke="${WOD}" stroke-opacity=".45" stroke-width="2.500"/>
        <path d="M500 430C506 520 502 640 506 740M560 430C562 520 560 640 562 740M620 426C618 520 620 640 620 740" fill="none" stroke="${WOL}" stroke-opacity=".3" stroke-width="3"/>
  </g>
  <g class="i-head">
    <path d="M590 92C640 116 650 190 628 236C620 256 604 262 594 254L578 150Z" fill="url(#i-hair)"/>
    <path d="M470 108C458 140 455 166 457 184C457 192 452 200 446 210C443 217 449 221 456 222C455 228 457 232 459 235C457 240 459 246 463 249C463 262 470 276 486 281C512 288 548 276 572 252C592 232 600 200 598 164C596 120 566 88 528 86C500 85 480 92 470 108Z" fill="url(#i-face)"/>
    <path d="M572 252C592 232 600 200 598 164L584 160C584 204 566 246 506 278C530 278 554 268 572 252Z" fill="${SKD}" opacity=".5"/>
    <path d="M578 176C590 160 610 170 607 190C604 208 590 220 580 214Z" fill="${SK}"/><path d="M586 184C594 178 602 184 600 194C598 202 592 206 588 206" fill="none" stroke="${SKD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M500 222C508 230 520 232 532 228" fill="none" stroke="${SKD}" stroke-opacity=".0" stroke-width="3"/>
    <ellipse cx="520" cy="214" rx="21" ry="12" fill="#e08f72" opacity=".28"/><ellipse cx="467" cy="212" rx="9" ry="9" fill="#e08f72" opacity=".2"/>
    <path class="i-brow" d="M500 150C512 142 530 142 544 151M464 149C468 145 474 144 480 147" fill="none" stroke="${HAD}" stroke-width="5" stroke-linecap="round"/>
    <g class="i-eyes is-open"><path d="M502 176C510 165 530 164 541 176C532 185 512 186 502 176Z" fill="#fff8ee"/><path d="M464 176C468 167 478 167 484 175C480 183 469 184 464 176Z" fill="#fff8ee"/>
      <g class="i-iris"><circle cx="517" cy="175" r="8" fill="#4d8296"/><circle cx="517" cy="175" r="4" fill="#1a2328"/><circle cx="514" cy="171.500" r="2.200" fill="#fff"/><circle cx="472" cy="175" r="7" fill="#4d8296"/><circle cx="472" cy="175" r="3.600" fill="#1a2328"/><circle cx="469.500" cy="172" r="2" fill="#fff"/></g>
      <path d="M499 177C508 163 531 161 544 175M462 177C466 165 478 164 485 173" fill="none" stroke="#4a2a18" stroke-width="4" stroke-linecap="round"/></g>
    <g class="i-eyes is-down"><path d="M501 177C510 172 532 172 542 177C533 187 511 188 501 177Z" fill="#fff8ee"/><path d="M463 178C468 173 478 173 484 177C480 185 469 186 463 178Z" fill="#fff8ee"/><path d="M509 174H526C527 184 522 186 517 186C511 186 508 182 509 174Z" fill="#4d8296"/><path d="M465 175H477C478 183 474 185 471 185C467 185 464 181 465 175Z" fill="#4d8296"/><ellipse cx="517" cy="181" rx="3.600" ry="4.200" fill="#1a2328"/><ellipse cx="471" cy="181" rx="2.900" ry="3.800" fill="#1a2328"/>
      <path d="M498 178C500 163 532 159 545 176C532 171 511 172 498 178ZM461 179C463 166 479 164 486 176C479 172 468 173 461 179Z" fill="${SKD}" fill-opacity=".55"/><path d="M498 178C510 171 532 171 545 176M461 179C468 172 479 172 486 176" fill="none" stroke="#4a2a18" stroke-width="4.200" stroke-linecap="round"/></g>
    <g class="i-eyes is-side"><path d="M502 176C510 165 530 164 541 176C532 185 512 186 502 176Z" fill="#fff8ee"/><path d="M464 176C468 167 478 167 484 175C480 183 469 184 464 176Z" fill="#fff8ee"/><circle cx="532" cy="175" r="7.500" fill="#4d8296"/><circle cx="532" cy="175" r="3.800" fill="#1a2328"/><circle cx="479" cy="175" r="6" fill="#4d8296"/><circle cx="479" cy="175" r="3.200" fill="#1a2328"/><path d="M499 177C508 165 531 164 544 175M462 177C466 167 478 166 485 173" fill="none" stroke="#4a2a18" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M456 210C454 214 458 218 466 217" fill="none" stroke="#a8694a" stroke-width="3" stroke-linecap="round"/>
    <g class="i-mouth is-calm"><path d="M461 239C470 242 484 243 498 238" fill="none" stroke="#a2503f" stroke-width="4.400" stroke-linecap="round"/><path d="M467 248C474 250 482 250 488 247" fill="none" stroke="${SKD}" stroke-width="3" stroke-linecap="round"/></g>
    <g class="i-mouth is-smile"><path d="M460 236C470 247 488 248 503 233" fill="none" stroke="#a2503f" stroke-width="4.600" stroke-linecap="round"/><path d="M503 233l4-3" stroke="${SKD}" stroke-width="3" stroke-linecap="round"/></g>
    <g class="i-mouth is-firm"><path d="M462 241C472 239 484 239 495 241" fill="none" stroke="#94463a" stroke-width="4.800" stroke-linecap="round"/></g>
    <path d="M463 128C456 106 474 74 520 66C580 58 632 96 632 156C632 176 624 190 612 196C612 176 604 164 592 164C588 140 572 122 548 112C522 126 488 134 463 128Z" fill="url(#i-hair)"/>
    <path d="M548 112C520 104 498 92 486 84M600 160C598 132 578 106 548 96M618 170C618 136 594 100 556 82" fill="none" stroke="${HAL}" stroke-width="3.500" stroke-linecap="round" opacity=".8"/>
    <path d="M466 126C458 136 456 150 458 162C450 150 450 134 463 122Z" fill="${HA}"/>
    <path d="M592 164C596 190 592 214 598 240" fill="none" stroke="${HA}" stroke-width="7" stroke-linecap="round"/>
  </g>
  <g class="i-far"><path d="M408 398C392 440 396 500 416 560C428 592 462 588 470 560C476 530 470 500 462 470Z" fill="${WOD}"/><path d="M430 586C404 566 388 536 380 508L412 484C426 504 448 520 466 540Z" fill="url(#i-wool)" stroke="${WOD}" stroke-opacity=".5" stroke-width="3"/><path d="M382 514C374 500 384 482 402 478L420 492L398 520Z" fill="${WOL}"/>
    <path d="M410 484C396 470 372 466 352 474C344 480 350 490 360 489L374 494C370 504 374 514 386 516Z" fill="${SKD}"/></g>`

/** In front of the photo: a thumb on the card, and the near arm in each of its places. */
export const ARMS = `<g class="i-thumb"><path d="M398 470C384 464 366 466 354 474C346 480 350 490 360 489C370 488 378 490 386 496Z" fill="${SK}"/><path d="M356 476c4-2 8-2 11 0" stroke="#f6d8bd" stroke-width="4" stroke-linecap="round" fill="none"/></g>
  <g class="i-near"><path d="M650 380C690 372 716 396 726 440C738 520 742 620 736 706H657C652 620 646 540 640 470Z" fill="url(#i-wool)"/><path d="M642 470C649 560 654 630 657 706" fill="none" stroke="${WOD}" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/></g>
  <g class="i-in" clip-path="url(#i-edge)"><path d="M652 382C700 380 734 420 738 490C742 570 730 640 700 676C676 700 636 706 596 702L300 700L300 600L580 612C612 590 626 540 634 470Z" fill="url(#i-wool)"/><path d="M634 470C628 536 612 590 580 612C614 616 648 606 664 582" fill="none" stroke="${WOD}" stroke-opacity=".65" stroke-width="4" stroke-linecap="round"/><path d="M604 698C618 684 622 662 614 640M500 612C494 640 494 672 499 696M440 608C432 636 432 672 439 696" fill="none" stroke="${WOD}" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/></g>
  <g class="i-rest"><path d="M452 372C412 372 396 404 390 446C380 520 376 600 390 652C400 688 440 706 480 708L560 714L562 668L474 650C462 600 466 520 470 460Z" fill="url(#i-wool)"/><path d="M470 460C466 520 462 600 474 650" fill="none" stroke="${WOD}" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
    <path d="M650 380C690 372 716 396 726 440C740 520 744 604 718 660C702 692 664 708 624 710L540 716L536 668L634 650C644 610 646 540 640 470Z" fill="url(#i-wool)"/><path d="M640 470C646 540 644 610 634 650M474 650C452 652 432 642 420 626M634 650C658 648 678 636 690 616" fill="none" stroke="${WOD}" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
    <path d="M556 668C530 660 500 664 480 676C466 684 462 698 474 706C490 718 530 722 560 712Z" fill="${SKD}"/>
    <path d="M540 664C516 658 484 666 470 682C464 692 474 698 484 694C478 702 486 710 498 706C496 714 508 718 518 713C522 720 534 720 542 714L566 712L566 668Z" fill="${SK}"/><path d="M484 694L508 682M498 706L520 694M518 713L534 704" fill="none" stroke="${SKD}" stroke-width="3" stroke-linecap="round"/><path d="M556 666L570 667L572 715L558 717C552 698 552 682 556 666Z" fill="${WOL}"/></g>
  <g class="i-lap"><path d="M452 372C412 372 396 404 390 446C380 520 382 620 389 706H468C461 620 466 540 470 460Z" fill="url(#i-wool)"/><path d="M470 460C466 540 461 620 468 706" fill="none" stroke="${WOD}" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/></g>`
/** Outside the picture: where her arm crosses its edge it is already somewhere else. */
export const EDGE = `<clipPath id="i-edge"><path d="M${PIC.x + PIC.s} 0H${SHEET.w}V${SHEET.h}H${PIC.x + PIC.s}Z"/></clipPath>`

/** A 1982 instant camera, seen from the front. */
export const CAMERA = `<svg viewBox="0 0 260 200" aria-hidden="true"><path d="M28 176L44 62C46 50 54 44 66 44H194C206 44 214 50 216 62L232 176Z" fill="#2b2a2c"/><path d="M44 62C46 50 54 44 66 44H194C206 44 214 50 216 62L220 92H40Z" fill="#3b3a3d"/>
  <path d="M20 156H240V182C240 188 236 192 230 192H30C24 192 20 188 20 182Z" fill="#1c1b1d"/><path d="M36 165H224V174H36Z" fill="#0c0c0d"/>
  <path d="M58 104H202V116H58Z" fill="#d8402c"/><path d="M58 112H202V116H58Z" fill="#f0a32c"/><path d="M58 108H202V112H58Z" fill="#ea7a28"/><path d="M58 116H202V120H58Z" fill="#4c9a5c"/><path d="M58 120H202V124H58Z" fill="#3a7fae"/>
  <circle cx="130" cy="104" r="44" fill="#161517"/><circle cx="130" cy="104" r="35" fill="#2f2e31"/><circle cx="130" cy="104" r="22" fill="#10202a"/><circle cx="130" cy="104" r="13" fill="#24506a"/><circle cx="124" cy="97" r="5" fill="#cfe8f0"/>
  <path d="M62 56H104V82H62Z" fill="#161517"/><path d="M66 60H100V78H66Z" fill="#dfe8ea"/><path d="M74 60V78M83 60V78M92 60V78" stroke="#a9b8bd" stroke-width="2"/><path d="M160 56H198V78H160Z" fill="#161517"/><path d="M165 60H193V74H165Z" fill="#33566a"/><path d="M168 62L178 62L170 72L166 72Z" fill="#8fb6c6"/><circle cx="204" cy="136" r="10" fill="#d8402c"/><circle cx="201" cy="133" r="3" fill="#f59a86"/></svg>`
export const ENVELOPE = `<svg viewBox="0 0 260 180" aria-hidden="true"><path d="M10 20H250V170H10Z" fill="#c9a46a"/><path d="M10 170L110 88M250 170L150 88" stroke="#a58148" stroke-width="3"/><path d="M10 20H250L134 106Q130 109 126 106Z" fill="#dcbb84"/><path d="M10 20L126 106Q130 109 134 106L250 20" fill="none" stroke="#a58148" stroke-width="3"/><circle cx="130" cy="104" r="15" fill="#8f2a1e"/><circle cx="130" cy="104" r="9" fill="none" stroke="#b5503f" stroke-width="3"/></svg>`
/** The camera going back: a drawer of the safe, half shut. */
export const SAFE = `<svg viewBox="0 0 420 250" aria-hidden="true"><path d="M20 60H400V240H20Z" fill="#7d8b90"/><path d="M34 74H386V226H34Z" fill="#5f6d73"/><path d="M48 88H372V212H48Z" fill="#8f9da2"/><path d="M48 88H372V104H48Z" fill="#a9b6ba"/><circle cx="120" cy="154" r="30" fill="#5f6d73"/><circle cx="120" cy="154" r="22" fill="#c9d3d6"/><path d="M120 154L120 136" stroke="#3a4549" stroke-width="5" stroke-linecap="round"/><path d="M270 142H336V166H270Z" fill="#5f6d73" /><path d="M276 146H330V156H276Z" fill="#c9d3d6"/><path d="M190 126H238V182H190Z" fill="#fffaf0"/><path d="M200 140L228 168M228 140L200 168" stroke="#b3321f" stroke-width="5" stroke-linecap="round"/><path d="M20 60L44 34H376L400 60Z" fill="#a9b6ba"/></svg>`

/** The sea, one day. t in seconds; the same t is the same photo. */
export function paintSea(g: G2, t: number): void {
  const s = g.canvas.width / 400
  g.save()
  g.scale(s, s)
  const sky = g.createLinearGradient(0, 0, 0, 170)
  sky.addColorStop(0, '#8fc3d6')
  sky.addColorStop(1, '#f7e6c6')
  g.fillStyle = sky
  g.fillRect(0, 0, 400, 400)
  g.fillStyle = 'rgb(255 250 236 / 0.75)'
  for (const [a, b, c] of [[90, 62, 60], [140, 74, 44], [300, 44, 66], [350, 56, 40]]) {
    g.beginPath()
    g.ellipse(((a + t * 1.6) % 520) - 50, b, c, 9, -0.03, 0, 7)
    g.fill()
  }
  // far water, then rows that come nearer and grow
  const far = g.createLinearGradient(0, 160, 0, 330)
  far.addColorStop(0, '#3f8ea6')
  far.addColorStop(1, '#1f6480')
  g.fillStyle = far
  g.fillRect(0, 160, 400, 240)
  for (let i = 0; i < 9; i++) {
    const k = ((i + t * 0.11) % 9) / 9
    const y = 160 + 150 * k ** 1.7
    const a = 0.6 + 6.5 * k
    g.fillStyle = `rgb(${58 - 30 * k} ${140 - 32 * k} ${164 - 26 * k})`
    g.beginPath()
    g.moveTo(0, y + 60)
    for (let x = 0; x <= 400; x += 8) g.lineTo(x, y + Math.sin(x * (0.075 - 0.05 * k) + i * 2.1 + t * 0.7) * a)
    g.lineTo(400, y + 60)
    g.fill()
    g.strokeStyle = `rgb(240 250 248 / ${0.15 + 0.6 * k})`
    g.lineWidth = 0.8 + 3 * k
    g.beginPath()
    const from = ((i * 131) % 260) - 20
    for (let x = from; x < from + 70 + 190 * k; x += 6) g.lineTo(x, y + Math.sin(x * (0.075 - 0.05 * k) + i * 2.1 + t * 0.7) * a - 1)
    g.stroke()
  }
  // the sand, and the last wave that goes up it and comes back
  g.fillStyle = '#e6cfa0'
  g.beginPath()
  g.moveTo(0, 338)
  g.quadraticCurveTo(200, 318, 400, 346)
  g.lineTo(400, 400)
  g.lineTo(0, 400)
  g.fill()
  const up = 0.5 - 0.5 * Math.cos(t * 0.8)
  const edge = (x: number, d: number) => 326 + up * 34 + d + Math.sin(x * 0.03 + 1.3) * 7 + Math.sin(x * 0.011 + t * 0.3) * 6
  g.fillStyle = 'rgb(196 170 122 / 0.85)'
  g.beginPath()
  g.moveTo(0, 318)
  for (let x = 0; x <= 400; x += 8) g.lineTo(x, 362 + Math.sin(x * 0.03 + 1.3) * 7)
  g.lineTo(400, 318)
  g.fill()
  g.fillStyle = 'rgb(66 142 160 / 0.92)'
  g.beginPath()
  g.moveTo(0, 300)
  for (let x = 0; x <= 400; x += 8) g.lineTo(x, edge(x, 0))
  g.lineTo(400, 300)
  g.fill()
  g.lineWidth = 7
  g.strokeStyle = 'rgb(255 255 250 / 0.95)'
  g.beginPath()
  for (let x = 0; x <= 400; x += 8) g.lineTo(x, edge(x, 0) + Math.sin(x * 0.19) * 1.6)
  g.stroke()
  g.restore()
}
/** The photo in the envelope: a man with his back to the lens, at an open window. Only the curtain ever moves. */
export function paintMan(g: G2, t: number): void {
  const s = g.canvas.width / 400
  g.save()
  g.scale(s, s)
  g.fillStyle = '#6d6f6a'
  g.fillRect(0, 0, 400, 400)
  g.fillStyle = '#5a5c57'
  g.fillRect(0, 316, 400, 84)
  const sky = g.createLinearGradient(0, 40, 0, 290)
  sky.addColorStop(0, '#c3ced2')
  sky.addColorStop(1, '#e8e4d6')
  g.fillStyle = sky
  g.fillRect(96, 34, 208, 262)
  g.fillStyle = '#9aa5a6'
  for (const [a, b, w] of [[96, 220, 34], [134, 196, 26], [168, 232, 44], [220, 206, 30], [256, 226, 48]]) g.fillRect(a, b, w, 296 - b)
  g.strokeStyle = '#3f413d'
  g.lineWidth = 10
  g.strokeRect(96, 34, 208, 262)
  g.fillStyle = '#4a4c48'
  g.fillRect(84, 292, 232, 14)
  g.fillStyle = '#22252a'
  g.beginPath()
  g.moveTo(134, 400)
  g.bezierCurveTo(132, 300, 136, 226, 158, 208)
  g.bezierCurveTo(172, 198, 182, 196, 186, 186)
  g.lineTo(216, 186)
  g.bezierCurveTo(220, 196, 230, 198, 244, 208)
  g.bezierCurveTo(266, 226, 270, 300, 268, 400)
  g.fill()
  g.fillStyle = '#b98c6c'
  g.fillRect(188, 168, 26, 24)
  g.beginPath()
  g.ellipse(201, 146, 27, 33, 0, 0, 7)
  g.fill()
  g.fillStyle = '#4a3b30'
  g.beginPath()
  g.moveTo(173, 160)
  g.bezierCurveTo(166, 104, 236, 104, 229, 160)
  g.bezierCurveTo(224, 172, 178, 172, 173, 160)
  g.fill()
  g.fillStyle = '#c9c4b4'
  g.beginPath()
  g.moveTo(290, 28)
  g.lineTo(356, 28)
  g.lineTo(356, 340)
  const w = Math.sin(t * 1.1) * 12
  g.bezierCurveTo(330, 336, 316 + w, 330, 284 + w * 1.6, 336)
  g.bezierCurveTo(278 + w, 240, 292, 130, 290, 28)
  g.fill()
  g.strokeStyle = 'rgb(120 114 100 / 0.6)'
  g.lineWidth = 3
  for (const k of [306, 324, 340]) {
    g.beginPath()
    g.moveTo(k, 30)
    g.quadraticCurveTo(k - 4, 180, k - 4 + (w * (356 - k)) / 50, 334)
    g.stroke()
  }
  g.restore()
}
