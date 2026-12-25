// SCP-173 art, drawn by SCPVerse in SVG. Not based on the original sculpture photo.
import { variant } from '../../variants'

// Item 16: a = the round-5 figure (a crude humanoid of poured concrete) · b = the first slice's block figure
// · c = a, unlit: a near-black silhouette in the light pool.
export const STATUE = variant('statue', ['a', 'b', 'c'] as const, 'a')
// One-point perspective cell: viewBox 1600 x 900, vanishing point (800, 470).

export const VP = { x: 800, y: 470 }
export const FOCAL = 760 // px per metre at 1 m
export const CAM_H = 1.6 // eye height, metres
export const STATUE_H = 1.9 // metres
const DRAWN_H = 680 // statue drawing height in its own units

/** Screen placement of the statue's base and its scale at distance d (m), lateral x (m). */
export function place(d: number, lateral: number) {
  const s = (FOCAL * STATUE_H) / d / DRAWN_H
  return {
    x: VP.x + (lateral * FOCAL) / d,
    y: VP.y + (FOCAL * CAM_H) / d,
    s,
  }
}

const backWall = (() => {
  const d = 6.6
  const hw = (2.4 * FOCAL) / d
  const top = VP.y - (1.6 * FOCAL) / d
  const bottom = VP.y + (CAM_H * FOCAL) / d
  return { l: VP.x - hw, r: VP.x + hw, t: top, b: bottom }
})()

/** What two weeks leave on the floor, in the order it is cleaned. The dark edge near the door goes early, so
 *  that the last stains to go are the ones in the light. */
export const DIRT = [
  { x: 730, y: 684, rx: 120, ry: 16 }, { x: 806, y: 800, rx: 126, ry: 16 }, { x: 540, y: 808, rx: 140, ry: 17 }, { x: 1000, y: 774, rx: 92, ry: 13 },
  { x: 676, y: 758, rx: 96, ry: 13 }, { x: 868, y: 742, rx: 104, ry: 13 }, { x: 612, y: 710, rx: 66, ry: 10 }, { x: 950, y: 714, rx: 74, ry: 11 },
]

/** Point on a wall edge line from the back-wall corner out to the frame. */
const ray = (x: number, y: number, k: number) => [VP.x + (x - VP.x) * k, VP.y + (y - VP.y) * k]

export const BODY =
  'M -112 -470 C -122 -420 -128 -330 -126 -240 C -124 -170 -114 -90 -100 0 L -14 0 L -8 -60 L 8 -60 L 14 0 L 100 0 ' +
  'C 112 -90 120 -170 122 -240 C 124 -330 120 -420 110 -470 C 86 -500 50 -510 0 -512 C -50 -510 -88 -500 -112 -470 Z'
// head: a heavy, chiselled block set straight onto the shoulders
export const HEAD = 'M -58 -600 L -48 -660 L 0 -678 L 50 -664 L 66 -606 L 58 -540 L 20 -508 L -30 -508 L -56 -540 Z'

export function cellSvg(): string {
  const { l, r, t, b } = backWall
  const K = 9
  const [ltx, lty] = ray(l, t, K)
  const [lbx, lby] = ray(l, b, K)
  const [rtx, rty] = ray(r, t, K)
  const [rbx, rby] = ray(r, b, K)

  // Board-formwork seams on the back wall and the floor joints receding to the VP.
  let seams = ''
  for (let i = 1; i < 6; i++) {
    const y = t + ((b - t) * i) / 6
    seams += `<line x1="${l}" y1="${y}" x2="${r}" y2="${y}" class="seam"/>`
  }
  let joints = ''
  for (const d of [1.2, 2, 3, 4.4]) {
    const y = VP.y + (CAM_H * FOCAL) / d
    joints += `<line x1="0" y1="${y}" x2="1600" y2="${y}" class="joint"/>`
  }
  for (const x of [-1.2, 0, 1.2]) {
    joints += `<line x1="${VP.x + (x * FOCAL) / 6.6}" y1="${b}" x2="${VP.x + (x * FOCAL) / 0.4}" y2="${VP.y + (CAM_H * FOCAL) / 0.4}" class="joint"/>`
  }

  // Fluorescent fixture along the ceiling centre line, from 1.6 m to 6 m.
  const ceil = (d: number) => VP.y - (1.6 * FOCAL) / d
  const tw = (d: number) => (0.09 * FOCAL) / d
  const tube = `M ${VP.x - tw(1.6)} ${ceil(1.6)} L ${VP.x + tw(1.6)} ${ceil(1.6)} L ${VP.x + tw(6)} ${ceil(6)} L ${VP.x - tw(6)} ${ceil(6)} Z`

  return `
<svg class="cell-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs>
    <filter id="c-grain" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.075  0 0 0 0 0.07  0 0 0 -1.3 0.78"/>
    </filter>
    <filter id="c-mottle" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed="11"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.048  0 0 0 0 0.045  0 0 0 -1.6 0.75"/>
    </filter>
    <filter id="c-stain" color-interpolation-filters="sRGB" x="-30%" y="-60%" width="160%" height="220%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="23" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="3"/>
    </filter>
    <filter id="c-spray" color-interpolation-filters="sRGB" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="5" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="0.6" result="b"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="9" result="m"/>
      <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 1.35" result="mask"/>
      <feComposite in="b" in2="mask" operator="in"/>
    </filter>
    <filter id="c-concrete" color-interpolation-filters="sRGB" x="-4%" y="-3%" width="108%" height="106%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7" result="big"/>
      <feDisplacementMap in="SourceGraphic" in2="big" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="rough"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.016 0.03" numOctaves="3" seed="19" result="blot"/>
      <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.13  0 0 0 -3 1.5" result="stains"/>
      <feComposite in="stains" in2="rough" operator="in" result="stainsIn"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="3" result="fine"/>
      <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.19  0 0 0 0 0.17  0 0 0 -5 2.1" result="pits"/>
      <feComposite in="pits" in2="rough" operator="in" result="pitsIn"/>
      <feMerge><feMergeNode in="rough"/><feMergeNode in="stainsIn"/><feMergeNode in="pitsIn"/></feMerge>
    </filter>
    <filter id="c-paint" color-interpolation-filters="sRGB" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="13" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="1.1"/>
    </filter>
    <filter id="c-over" color-interpolation-filters="sRGB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="c-rim" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="c-soft" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="14"/></filter>
    <linearGradient id="g-back" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8e8981"/><stop offset="0.5" stop-color="#6c6861"/><stop offset="1" stop-color="#3a3834"/>
    </linearGradient>
    <linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4c4945"/><stop offset="0.3" stop-color="#2c2a27"/><stop offset="1" stop-color="#0b0a0a"/>
    </linearGradient>
    <linearGradient id="g-left" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#57534d"/><stop offset="0.6" stop-color="#262421"/><stop offset="1" stop-color="#0d0c0b"/>
    </linearGradient>
    <linearGradient id="g-right" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#4f4b46"/><stop offset="0.6" stop-color="#22201e"/><stop offset="1" stop-color="#0b0b0a"/>
    </linearGradient>
    <linearGradient id="g-ceil" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#3f3c38"/><stop offset="1" stop-color="#0a0a09"/>
    </linearGradient>
    <linearGradient id="g-statue" x1="0" y1="-512" x2="0" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#6a665f"/><stop offset="0.35" stop-color="#57534c"/><stop offset="0.75" stop-color="#433f3a"/><stop offset="1" stop-color="#36332f"/>
    </linearGradient>
    <linearGradient id="g-sn-x" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#211f1c"/><stop offset="0.2" stop-color="#4a4741"/><stop offset="0.42" stop-color="#77736b"/><stop offset="0.6" stop-color="#5f5b54"/><stop offset="0.84" stop-color="#36332f"/><stop offset="1" stop-color="#1d1b19"/>
    </linearGradient>
    <linearGradient id="g-sn-head" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3a3733"/><stop offset="0.3" stop-color="#625e57"/><stop offset="0.5" stop-color="#77736b"/><stop offset="0.75" stop-color="#5a564f"/><stop offset="1" stop-color="#34312d"/>
    </linearGradient>
    <linearGradient id="g-sn-y" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6e6" stop-opacity="0.2"/><stop offset="0.22" stop-color="#fff6e6" stop-opacity="0"/><stop offset="0.7" stop-color="#000" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/>
    </linearGradient>
    <filter id="c-ao" color-interpolation-filters="sRGB" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
    <radialGradient id="g-pool" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#e6f0dc" stop-opacity="0.32"/><stop offset="1" stop-color="#e6f0dc" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g-light" cx="800" cy="440" r="760" gradientUnits="userSpaceOnUse" gradientTransform="translate(800 440) scale(1 0.8) translate(-800 -440)">
      <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.38" stop-color="#000" stop-opacity="0.12"/><stop offset="0.75" stop-color="#000" stop-opacity="0.72"/><stop offset="1" stop-color="#000" stop-opacity="0.92"/>
    </radialGradient>
    <clipPath id="clip-back"><rect x="${l}" y="${t}" width="${r - l}" height="${b - t}"/></clipPath>
  </defs>

  <g class="room">
    <polygon points="${l},${t} ${r},${t} ${rtx},${rty} ${ltx},${lty}" fill="url(#g-ceil)"/>
    <polygon points="${l},${t} ${l},${b} ${lbx},${lby} ${ltx},${lty}" fill="url(#g-left)"/>
    <polygon points="${r},${t} ${r},${b} ${rbx},${rby} ${rtx},${rty}" fill="url(#g-right)"/>
    <polygon points="${l},${b} ${r},${b} ${rbx},${rby} ${lbx},${lby}" fill="url(#g-floor)"/>
    <rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" fill="url(#g-back)"/>
    <g clip-path="url(#clip-back)">${seams}
      <text x="${VP.x}" y="${VP.y + 64}" class="stencil" filter="url(#c-spray)">173</text>
      <path d="M ${VP.x - 120} ${VP.y + 96} q 60 -8 130 -2 t 110 4" class="spray-red" filter="url(#c-paint)"/>
    </g>
    <g class="joints">${joints}</g>
    <rect width="1600" height="900" filter="url(#c-mottle)" opacity="0.5"/>
    <rect width="1600" height="900" filter="url(#c-grain)" opacity="0.55"/>
    ${DIRT.map((d) => `<g class="dirt"><ellipse cx="${d.x}" cy="${d.y}" rx="${d.rx}" ry="${d.ry}" class="stain" filter="url(#c-stain)"/><ellipse cx="${d.x}" cy="${d.y}" rx="${d.rx * 1.05}" ry="${d.ry * 1.1}" class="wet" filter="url(#c-stain)"/></g>`).join('')}
    <ellipse cx="${VP.x}" cy="${b + 40}" rx="420" ry="70" fill="url(#g-pool)"/>
    <path d="${tube}" class="tube"/>
    <path d="${tube}" class="tube-glow" filter="url(#c-soft)"/>
  </g>

  <g class="scratches"></g>

  <g class="statue-pos">
    <ellipse class="statue-shadow" cx="0" cy="4" rx="${STATUE === 'b' ? 150 : 175}" ry="24" filter="url(#c-soft)"/>
${STATUE === 'b' ? statueOld() : statueNew()}
  </g>
  <rect class="falloff" width="1600" height="900" fill="url(#g-light)"/>
  <rect class="tint" width="1600" height="900"/>
</svg>`
}

// Our figure: a crude concrete idol, cut in flat planes lit by the tube above. One monolith with the arms carved in relief,
// a heavy chiselled head set on the shoulders, stump feet. Origin at the
// base centre, y up is negative. Drawn by SCPVerse; not based on any photo.

// Round 5 figure. Parts are drawn twice: a sideways gradient for the round of the form, then a
// top-down one for the tube light above. Origin at the base centre; y up is negative.
const P = {
  legL: 'M -96 0 L -92 -26 L -86 -40 C -82 -110 -78 -170 -76 -205 L -10 -205 C -12 -150 -12 -80 -8 -26 L -6 0 Z',
  legR: 'M 6 0 L 8 -26 C 12 -80 12 -150 10 -205 L 78 -205 C 80 -170 84 -110 88 -40 L 94 -26 L 98 0 Z',
  torso:
    'M -92 -196 C -96 -240 -90 -280 -86 -300 C -92 -360 -104 -410 -106 -446 C -108 -474 -96 -494 -64 -504 C -44 -510 -34 -514 -30 -516 ' +
    'L 30 -516 C 36 -514 48 -510 68 -504 C 100 -494 110 -472 108 -444 C 106 -410 94 -360 88 -300 C 92 -280 98 -240 94 -196 C 60 -186 -60 -186 -92 -196 Z',
  armL:
    'M -104 -490 C -128 -482 -138 -456 -138 -420 C -140 -370 -146 -320 -144 -280 C -142 -250 -140 -226 -138 -206 L -112 -204 ' +
    'C -114 -230 -116 -260 -116 -290 C -116 -330 -114 -380 -112 -420 C -110 -450 -106 -470 -96 -484 Z',
  handL: 'M -146 -212 C -152 -190 -150 -168 -140 -156 C -128 -148 -112 -152 -106 -166 C -102 -182 -106 -200 -110 -212 Z',
  armR:
    'M 102 -490 C 126 -482 136 -458 138 -424 C 140 -380 142 -330 140 -290 C 138 -262 136 -240 134 -222 L 108 -220 ' +
    'C 110 -244 112 -270 112 -298 C 112 -340 110 -386 108 -424 C 106 -452 102 -472 94 -484 Z',
  handR: 'M 140 -228 C 146 -206 144 -186 134 -174 C 122 -166 106 -170 102 -184 C 98 -200 102 -216 106 -228 Z',
  neck: 'M -42 -506 C -38 -524 -34 -540 -30 -552 L 32 -552 C 36 -540 40 -524 46 -506 Z',
  // a hewn block more than a skull: flat planes, a heavy jaw, a little lopsided
  head: 'M -62 -554 L -77 -602 L -73 -664 L -42 -704 L 8 -713 L 55 -701 L 79 -663 L 83 -606 L 70 -559 L 36 -533 L -22 -530 Z',
  face: 'M -50 -566 L -58 -606 L -54 -652 L 58 -652 L 64 -606 L 56 -566 L 30 -548 L -20 -546 Z',
  brow: 'M -73 -664 L -42 -704 L 8 -713 L 55 -701 L 79 -663 L 58 -652 L -54 -652 Z',
}
const part = (d: string, cls = '') => `<path class="sn ${cls}" d="${d}"/><path class="sn-lit" d="${d}"/>`

function statueNew(): string {
  return `
    <g class="statue statue-new${STATUE === 'c' ? ' is-unlit' : ''}" transform="scale(0.955)">
      <g filter="url(#c-concrete)">
        ${part(P.legL)}${part(P.legR)}
        ${part(P.armL)}${part(P.armR)}
        ${part(P.torso)}
        <path class="sn-ao" d="M -112 -472 C -114 -400 -118 -300 -114 -212 M 110 -472 C 112 -400 114 -300 110 -226" filter="url(#c-ao)"/>
        ${part(P.handL)}${part(P.handR)}
        <path class="sn-ao" d="M 0 -192 L 0 -4" filter="url(#c-ao)"/>
        ${part(P.neck)}
        <ellipse class="sn-ao-fill" cx="4" cy="-512" rx="58" ry="12" filter="url(#c-ao)"/>
        ${part(P.head, 'sn-head')}
        <path class="sn-face" d="${P.face}"/>
        <path class="sn-top" d="${P.brow}"/>
        <path class="sn-eye" d="M -34 -626 L -8 -630 L -6 -612 L -30 -608 Z M 14 -631 L 40 -628 L 38 -610 L 16 -612 Z" filter="url(#c-ao)"/>
        <path class="sn-crack" d="M -40 -430 l 14 30 l -6 26 l 12 34 l -4 20 M 70 -300 l -10 22 l 6 18 M -60 -120 l 8 26"/>
        <path class="sn-chip" d="M -84 -380 l 14 -6 l 9 11 l -7 13 l -14 -3 z M 52 -420 l 10 -4 l 7 9 l -9 7 z M -40 -94 l 11 -2 l 5 10 l -10 4 z M 30 -690 l 12 -2 l 4 8 l -10 5 z"/>
      </g>
      <path class="sn-rim" d="M -66 -670 C -54 -698 -24 -712 6 -712 C 40 -712 66 -696 76 -664 M -128 -480 C -112 -498 -84 -506 -44 -512 M 44 -512 C 84 -506 112 -498 128 -480" filter="url(#c-rim)"/>
      <path class="sn-rebar" d="M -132 -156 L -150 -126 M 118 -480 L 140 -512 L 152 -508 M 62 -6 L 72 12"/>
    </g>
    <g class="statue-paint paint-over" filter="url(#c-over)">
      <path class="paint-green" d="M -42 -618 C -16 -628 30 -628 56 -618"/>
    </g>
    <g class="statue-paint" filter="url(#c-paint)">
      <path class="paint-green" d="M -42 -618 C -16 -628 30 -628 56 -618"/>
      <path class="paint-red" d="M -18 -606 C -17 -592 -19 -576 -18 -558 M 24 -608 C 25 -592 23 -568 25 -546"/>
      <circle class="paint-drop" cx="-18" cy="-556" r="2.6"/><circle class="paint-drop" cx="25" cy="-544" r="3"/>
      <path class="paint-red paint-thin" d="M -70 -360 c 20 10 44 14 70 8"/>
      <path class="paint-green paint-thin" d="M 118 -400 c 8 24 6 48 -4 72"/>
    </g>`
}

function statueOld(): string {
  return `    <g class="statue" filter="url(#c-concrete)">
      <path class="st-body" d="${BODY}"/>
      <path class="st-sideL" d="M -112 -470 C -122 -420 -128 -330 -126 -240 C -124 -170 -114 -90 -100 0 L -86 0 C -96 -90 -102 -170 -102 -240 C -102 -330 -98 -420 -88 -458 Z"/>
      <path class="st-sideR" d="M 110 -470 C 120 -420 124 -330 122 -240 C 120 -170 112 -90 100 0 L 86 0 C 96 -90 100 -170 100 -240 C 100 -330 96 -420 86 -458 Z"/>
      <path class="st-top" d="M -112 -470 C -88 -500 -50 -510 0 -512 C 50 -510 86 -500 110 -470 L 86 -458 C 62 -478 32 -486 0 -487 C -32 -486 -64 -478 -88 -458 Z"/>
      <path class="st-arm" d="M -88 -458 C -98 -400 -100 -300 -98 -214 L -74 -196 C -72 -280 -70 -370 -62 -448 Z"/>
      <path class="st-arm-lit" d="M -88 -458 L -62 -448 L -66 -420 L -91 -428 Z"/>
      <path class="st-arm" d="M 86 -458 C 96 -400 98 -306 96 -230 L 72 -212 C 70 -296 68 -376 60 -448 Z"/>
      <path class="st-arm-lit" d="M 86 -458 L 60 -448 L 64 -420 L 89 -428 Z"/>
      <path class="st-hand" d="M -98 -214 L -74 -196 L -78 -160 L -100 -168 Z"/>
      <path class="st-hand" d="M 96 -230 L 72 -212 L 76 -178 L 98 -186 Z"/>
      <path class="st-under" d="M -100 -168 L -78 -160 L -80 -150 L -102 -158 Z M 98 -186 L 76 -178 L 78 -168 L 100 -176 Z"/>
      <path class="st-notch" d="M -14 0 L -8 -60 L 8 -60 L 14 0 L 8 0 L 4 -48 L -4 -48 L -8 0 Z"/>
      <path class="st-neck" d="M -44 -500 L 40 -500 L 22 -508 L -32 -508 Z"/>
      <path class="st-head" d="${HEAD}"/>
      <path class="st-crown" d="M -48 -660 L 0 -678 L 50 -664 L 30 -644 L -26 -642 Z"/>
      <path class="st-cheekL" d="M -48 -660 L -26 -642 L -36 -596 L -40 -556 L -56 -540 L -58 -600 Z"/>
      <path class="st-cheekR" d="M 30 -644 L 50 -664 L 66 -606 L 58 -540 L 36 -558 L 40 -598 Z"/>
      <path class="st-chin" d="M -56 -540 L -40 -556 L 36 -558 L 58 -540 L 20 -508 L -30 -508 Z"/>
      <path class="st-socket" d="M -32 -592 L -10 -596 L -12 -584 L -30 -582 Z M 6 -597 L 30 -594 L 28 -583 L 8 -585 Z"/>
      <path class="st-chip" d="M -70 -400 l 12 -6 l 8 10 l -6 12 l -12 -2 z M 40 -330 l 9 -4 l 6 8 l -8 6 z M -40 -160 l 10 -2 l 4 9 l -9 4 z"/>
      <path class="st-rim" d="M -48 -660 L 0 -678 L 50 -664 M -108 -472 C -84 -498 -50 -508 0 -511 C 50 -508 84 -498 106 -472"/>
      <path class="st-rebar" d="M 112 -462 L 140 -500 L 150 -496"/>
      <path class="st-rebar" d="M -118 -160 L -140 -126"/>
      <path class="st-rebar" d="M 60 -10 L 68 8"/>
    </g>
    <g class="statue-paint paint-over" filter="url(#c-over)">
      <path class="paint-green" d="M -44 -606 C -20 -612 24 -612 54 -604"/>
    </g>
    <g class="statue-paint" filter="url(#c-paint)">
      <path class="paint-green" d="M -44 -606 C -20 -612 24 -612 54 -604"/>
      <path class="paint-red" d="M -20 -580 C -19 -566 -21 -548 -20 -534 M 18 -582 C 19 -566 17 -546 19 -520"/>
      <circle class="paint-drop" cx="-20" cy="-532" r="2.6"/><circle class="paint-drop" cx="19" cy="-518" r="3"/>
      <path class="paint-green paint-thin" d="M 60 -400 c 8 24 6 48 -4 72"/>
    </g>
`
}

/** The third person, in their own layer over the cell so that mopping never repaints the concrete.
 *  Units are centimetres, origin at the feet, mop to the right. The mask lets the statue stand in front. */
export function cleanerSvg(): string {
  const d = [P.legL, P.legR, P.armL, P.armR, P.torso, P.handL, P.handR, P.neck, P.head].join(' ')
  return `<svg class="cell-svg cleaner-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs><mask id="m-statue" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="#fff"/><g class="mask-pos"><path d="${d}" transform="scale(0.955)" fill="#000"/></g></mask>
    <linearGradient id="g-suit" x1="0" y1="-160" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5e4433"/><stop offset="0.4" stop-color="#392a20"/><stop offset="1" stop-color="#14110e"/></linearGradient>
    <radialGradient id="g-clsh"><stop offset="0" stop-color="#000" stop-opacity="0.75"/><stop offset="0.5" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <g class="cleaner-m"><g class="cleaner">
    <ellipse fill="url(#g-clsh)" cx="6" cy="1" rx="62" ry="9"/>
    <path class="cl-suit" d="M -20 0 L -19 -7 C -18 -40 -18 -62 -17 -84 L 4 -86 C 0 -58 -5 -30 -6 -7 L 0 0 Z"/>
    <path class="cl-suit" d="M 6 0 L 7 -7 C 5 -36 0 -60 -4 -84 L 18 -82 C 20 -54 22 -30 22 -7 L 31 0 Z"/>
    <path class="cl-suit" d="M -18 -80 C -24 -108 -14 -136 8 -146 C 22 -151 35 -145 35 -132 C 34 -112 23 -96 19 -78 C 6 -74 -8 -74 -18 -80 Z"/>
    <path class="cl-rim" d="M -19 -96 C -20 -122 -8 -141 10 -147 C 18 -149 25 -149 30 -145"/>
    <ellipse class="cl-skin" cx="37" cy="-154" rx="10" ry="12.5" transform="rotate(28 37 -154)"/>
    <path class="cl-cap" d="M 27 -160 C 28 -172 42 -175 49 -166 L 57 -158 L 45 -158 Z"/>
    <g class="cl-mop"><path class="cl-pole" d="M 44 -138 L 92 -8"/>
      <path class="cl-strings" d="M 86 -14 L 98 -14 L 118 0 L 108 3 L 98 0 L 90 4 L 80 0 L 70 2 Z"/>
      <path class="cl-arm" d="M 20 -134 L 38 -106 L 56 -106"/><path class="cl-arm" d="M 12 -130 L 34 -92 L 63 -86"/>
      <circle class="cl-skin" cx="57" cy="-105" r="4.6"/><circle class="cl-skin" cx="64" cy="-86" r="4.6"/></g>
  </g></g></svg>`
}

/** The end of the shift: the same door, from the corridor. Filters come from the cell's own SVG. */
export const doorSvg = () => `<svg class="cell-svg door-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="g-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a27"/><stop offset="0.16" stop-color="#4b4b46"/><stop offset="0.5" stop-color="#5d5d57"/><stop offset="0.86" stop-color="#41413c"/><stop offset="1" stop-color="#232320"/></linearGradient>
    <radialGradient id="g-hall" cx="800" cy="330" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.5" stop-color="#000" stop-opacity="0.3"/><stop offset="1" stop-color="#000" stop-opacity="0.94"/></radialGradient>
    <clipPath id="clip-gap"><rect x="622" y="640" width="356" height="13"/></clipPath>
  </defs>
  <rect y="-600" width="1600" height="1260" fill="#6b675f"/><rect y="652" width="1600" height="248" fill="url(#g-floor)"/><rect y="899" width="1600" height="900" fill="#0b0a0a"/>
  <g class="dr-seams">${[130, 260, 390, 520].map((y) => `<line x1="0" y1="${y}" x2="1600" y2="${y}" class="seam"/>`).join('')}</g>
  <path d="M 566 654 V 96 H 1034 V 654 H 990 V 140 H 610 V 654 Z" fill="#34332f"/><path d="M 566 96 H 1034 L 990 140 H 610 Z" fill="#6e6b63"/>
  <rect x="610" y="140" width="380" height="501" fill="url(#g-steel)"/>
  <path d="M 636 168 H 964 V 612 H 636 Z M 636 390 H 964" class="dr-line"/>
  ${[178, 390, 602].map((y) => `<rect x="566" y="${y - 21}" width="58" height="42" fill="#1f1f1c"/><rect x="572" y="${y - 15}" width="46" height="8" fill="#76746b"/>`).join('')}
  <text x="800" y="332" class="stencil dr-n" filter="url(#c-spray)">173</text>
  <path d="M 690 352 q 60 -7 118 -2 t 108 3" class="spray-red" filter="url(#c-paint)"/>
  <g class="dr-lock"><rect x="886" y="428" width="76" height="120" fill="#22221f"/><circle cx="924" cy="470" r="22" fill="none" stroke="#8b887d" stroke-width="9"/><path d="M 924 470 L 950 512" stroke="#8b887d" stroke-width="10" stroke-linecap="round"/></g>
  <rect x="764" y="58" width="72" height="22" rx="3" fill="#1c1b18"/><rect class="dr-lamp" x="772" y="64" width="56" height="10" rx="2"/>
  <rect width="1600" height="900" filter="url(#c-mottle)" opacity="0.45"/><rect width="1600" height="900" filter="url(#c-grain)" opacity="0.5"/>
  <rect y="-600" width="1600" height="2400" fill="url(#g-hall)"/>
  <path d="M 622 653 H 978 L 1090 760 H 510 Z" class="dr-spill" filter="url(#c-soft)"/>
  <rect x="610" y="640" width="380" height="13" fill="#0a0a08"/><g clip-path="url(#clip-gap)"><rect x="622" y="640" width="356" height="13" class="dr-gap"/><ellipse class="dr-shade" cx="0" cy="650" rx="54" ry="22"/></g>
  <g class="dr-kit"><path d="M 1092 200 L 1066 668" stroke="#5a4630" stroke-width="9" stroke-linecap="round"/><path d="M 1052 652 L 1082 652 L 1100 700 L 1078 694 L 1064 702 L 1050 694 L 1034 698 Z" fill="#6d5148"/>
    <path d="M 1112 610 H 1190 L 1180 700 H 1122 Z" fill="#6f6224"/><path d="M 1112 610 H 1190 L 1187 626 H 1115 Z" fill="#978739"/></g>
  </svg>`

/** The spare clipboard on the wall. */
export const boardSvg = () => `<svg class="cb-svg" viewBox="0 0 74 100" width="74" height="100" aria-hidden="true" focusable="false">
  <circle class="cb-nail" cx="37" cy="7" r="3.4"/>
  <g class="cb-board"><rect x="8" y="17" width="58" height="78" rx="3" fill="#5d422b"/><path d="M 8 20 V 92" stroke="#3a2919" stroke-width="3"/><rect x="14" y="26" width="46" height="63" fill="#cfcab9"/>
    <path d="M 20 42 H 54 M 20 51 H 48 M 20 60 H 54 M 20 69 H 42" stroke="#6f6a5d" stroke-width="2.4"/><path d="M 20 80 q 7 -7 11 0 t 12 -1" fill="none" stroke="#8d2f1c" stroke-width="2.2"/>
    <path d="M 24 15 H 50 V 28 H 24 Z" fill="#8b887d"/><path d="M 30 15 C 30 2 44 2 44 15" fill="none" stroke="#8b887d" stroke-width="4"/><path d="M 24 17 H 50" stroke="#c9c5b8" stroke-width="2"/></g>
</svg>`

/** Item 23: the figure as one flat shape, for the corners of the page. */
export function silhouetteSvg(): string {
  const d = [P.legL, P.legR, P.armL, P.armR, P.torso, P.handL, P.handR, P.neck, P.head].join(' ')
  return `<svg class="stalk-svg" viewBox="-160 -720 320 730" aria-hidden="true" focusable="false"><ellipse class="stalk-shadow" cx="0" cy="2" rx="150" ry="14"/><path class="stalk-body" d="${d}"/><path class="stalk-paint" d="M -42 -618 C -16 -628 30 -628 56 -618"/></svg>`
}

/** Item 26: the photo clipped to the file. Our own figure, shot from the cell door under the tube. */
export function photoSvg(): string {
  const d = [P.legL, P.legR, P.armL, P.armR, P.torso, P.handL, P.handR, P.neck, P.head].join(' ')
  return `<svg class="photo-svg" viewBox="0 0 300 340" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ph-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b5953"/><stop offset="0.62" stop-color="#3b3a36"/><stop offset="0.63" stop-color="#2c2b28"/><stop offset="1" stop-color="#1b1a18"/></linearGradient>
    <radialGradient id="ph-cone" cx="0.5" cy="0" r="0.9"><stop offset="0" stop-color="#e9ebe2" stop-opacity="0.55"/><stop offset="0.6" stop-color="#e9ebe2" stop-opacity="0.08"/><stop offset="1" stop-color="#e9ebe2" stop-opacity="0"/></radialGradient>
    <linearGradient id="ph-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a968c"/><stop offset="0.3" stop-color="#55524c"/><stop offset="1" stop-color="#1f1e1b"/></linearGradient>
    <filter id="ph-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <radialGradient id="ph-vig" cx="0.5" cy="0.48" r="0.72"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient>
  </defs>
  <rect width="300" height="340" fill="url(#ph-wall)"/>
  <rect width="300" height="340" fill="url(#ph-cone)"/>
  <rect x="128" y="0" width="44" height="7" fill="#f2f4ec"/>
  <ellipse cx="152" cy="312" rx="70" ry="8" fill="#000" opacity="0.45"/>
  <g transform="translate(150 318) scale(0.45)">
    <path d="${d}" fill="url(#ph-body)"/>
    <path d="M -42 -618 C -16 -628 30 -628 56 -618" fill="none" stroke="#7e8f6a" stroke-width="13" opacity="0.8"/>
    <path d="M 20 -560 l 3 40 M 34 -556 l 2 30" stroke="#6b3a30" stroke-width="7" opacity="0.7"/>
  </g>
  <rect width="300" height="340" fill="url(#ph-vig)"/>
  <rect width="300" height="340" filter="url(#ph-grain)" opacity="0.35"/>
</svg>`
}
