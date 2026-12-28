// The things on the desk of SCP-610, drawn: the jewel lamp, the marker on the tape, the map under the blue pencil. All of it is
// ours; the file only gives the lake, the villages and the blue line. What the cameras saw is in r610-flesh.ts.

/** Letters as somebody writes them with a thick marker, 14 units tall: [width, path]. */
const G: Record<string, [number, string]> = {
  A: [10, 'M.5 14L5 0L9.500 14M2.300 9.200H7.800'], C: [9, 'M9 2C5.500-1.800.5 1 .6 7.200S5.500 16 9 12'], D: [10, 'M1 0V14C11.500 14.600 12-.8.4.3'],
  E: [8, 'M8 .2H1V14H8.300M1 6.800H6.800'], F: [8, 'M8 .2H1V14M1 6.800H6.600'], G: [10, 'M9 2.200C5.500-1.800.5 1 .6 7.200S8 16 9.200 12.300V8H5.500'],
  H: [9, 'M1 0V14M9 0V14M1 7.300L9 6.700'], I: [2, 'M1 0V14'], L: [8, 'M1 0V14H8'], M: [12, 'M.6 14L1.500 0L6 9L10.500 0L11.500 14'], N: [10, 'M1 14V0L9 14V0'],
  O: [11, 'M5.500 0C-1.500.2-1 14 5.500 14S12.500.2 4.600.2'], P: [9, 'M1 14V.3C10.500-1 10.500 8.200 1 8'], R: [9, 'M1 14V.3C10.500-1 10 7.500 1 7.300L9 14'],
  S: [9, 'M8.500 1.800C5-1.500.5.5 1.200 4S8.800 7.500 8.600 11S3 15.500.6 11.800'], T: [9, 'M0 .4L9.500.1M4.800.3V14'], V: [10, 'M.5 0L5 14L9.500 0'], W: [13, 'M.5 0L3.500 14L6.500 3.500L9.500 14L12.500 0'], B: [9, 'M1 0V14M1 .3C10-.6 9 6.500 1 6.700C11 6.300 10.500 14.500 1 13.800'],
  U: [9, 'M1 0V9C1 16 9 16 9 9V0'], Q: [12, 'M5.500 0C-1.500.2-1 14 5.500 14S12.500.2 4.600.2M6.500 10L11.500 16'],
  Í: [3, 'M1 1V14M1.500-2L4-5'], Ã: [10, 'M.5 14L5 0L9.500 14M2.300 9.200H7.800M1.500-2.300C4-5 6-1 8.800-3.800'], ' ': [5, ''],
}
export function hand(text: string, cls = ''): string {
  const lines = text.toUpperCase().split('|').map((line, row) => {
    let w = 1.500
    const s = [...line].map((c, i) => {
      const [cw, d] = G[c] ?? G[' ']
      const k = ((i * 7 + row * 5 + line.length * 3) % 5) - 2
      const g = d && `<path d="${d}" transform="translate(${w.toFixed(1)} ${(k * 0.28).toFixed(2)}) rotate(${(k * 1.100).toFixed(1)} 5 7)"/>`
      w += cw + 2.800
      return g
    })
    return { w, s: s.join('') }
  })
  const W = Math.max(...lines.map((l) => l.w))
  return `<svg class="q-hand ${cls}" viewBox="-1 -6 ${W.toFixed(1)} ${lines.length * 20 + 3}" style="--w:${W.toFixed(1)};--n:${lines.length * 20 + 3}" aria-hidden="true">${lines.map((l, i) => `<g transform="translate(${((W - l.w) / 2).toFixed(1)} ${i * 20})">${l.s}</g>`).join('')}</svg>`
}

const ring = (n: number, fn: (a: number, i: number) => string) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2, i)).join('')
const p2 = (r: number, a: number, c = 100) => `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`

/** Gradients used by every drawing, once in the page. */
export const defs = `<svg width="0" height="0" class="q-defs" aria-hidden="true"><defs>
  <linearGradient id="q-steel" x1=".15" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e3edee"/><stop offset=".3" stop-color="#8fa3a6"/><stop offset=".52" stop-color="#48585b"/><stop offset=".72" stop-color="#a5b5b5"/><stop offset="1" stop-color="#2c3839"/></linearGradient>
  <linearGradient id="q-steel2" x1=".8" y1="1" x2=".15" y2="0"><stop offset="0" stop-color="#c9d5d4"/><stop offset=".5" stop-color="#5a6a6c"/><stop offset="1" stop-color="#26302f"/></linearGradient>
  <radialGradient id="q-off" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#7d6547"/><stop offset=".5" stop-color="#503c27"/><stop offset="1" stop-color="#231a12"/></radialGradient>
  <radialGradient id="q-on" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#fffbe6"/><stop offset=".3" stop-color="#ffe49a"/><stop offset=".68" stop-color="#f9ad3d"/><stop offset="1" stop-color="#b8640f"/></radialGradient>
  <filter id="q-pencil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.600"/></filter>
</defs></svg>`

/** A cut-glass lamp in its bezel. The lit glass is a second drawing on top: only its opacity changes. */
export const lamp = (cls = '') => `<span class="q-lamp ${cls}" aria-hidden="true"><svg viewBox="0 0 200 200">
  <circle cx="106" cy="111" r="88" fill="#0b1516" opacity=".42"/><circle cx="100" cy="100" r="90" fill="url(#q-steel)"/><circle cx="100" cy="100" r="76" fill="url(#q-steel2)"/><circle cx="100" cy="100" r="68" fill="#101514"/>
  <circle cx="100" cy="100" r="64" fill="url(#q-off)"/>${glass('#cfe3ea', 0.13, '#0d0906', 0.34)}
  <g class="q-lit"><circle cx="100" cy="100" r="65" fill="url(#q-on)"/>${glass('#fffbe8', 0.5, '#a24d06', 0.3)}</g>
  <path d="M58 72Q70 50 95 44L99 57Q80 62 70 80Z" fill="#bcd8e6" opacity=".5"/><path d="M103 43Q112 43 120 46L118 58Q110 56 104 56Z" fill="#bcd8e6" opacity=".36"/></svg></span>`
const glass = (a: string, ao: number, b: string, bo: number) => ring(12, (t, i) => `<path d="M${p2(26, t)}L${p2(63, t - 0.26)}L${p2(63, t + 0.26)}Z" fill="${i % 2 ? a : b}" opacity="${i % 2 ? ao : bo}"/>`) + `<circle cx="100" cy="100" r="27" fill="${a}" opacity="${ao * 0.8}"/>`

/** Height lines round a few tops, so that the hills agree with each other. */
function heights(): string {
  const tops = [[150, 130, 1], [330, 90, 0.75], [120, 360, 0.9], [300, 330, 0.55], [690, 420, 1.1], [735, 120, 0.7]]
  const f = (x: number, y: number) => tops.reduce((s, [a, b, h], i) => s + h * Math.exp(-(((x - a) / (105 + i * 6)) ** 2 + ((y - b) / (78 + i * 5)) ** 2)), 0) + 0.05 * Math.sin(x / 31 + y / 47) + 0.04 * Math.sin(y / 23 - x / 61)
  const S = 8
  let d = ''
  for (let lv = 0.14; lv < 1.15; lv += 0.12) for (let x = 0; x < 800; x += S) for (let y = 0; y < 560; y += S) {
    const v = [f(x, y), f(x + S, y), f(x + S, y + S), f(x, y + S)]
    const e: [number, number][] = []
    const cut = (i: number, j: number, ax: number, ay: number, bx: number, by: number) => { if (v[i] > lv !== v[j] > lv) { const t = (lv - v[i]) / (v[j] - v[i]); e.push([ax + (bx - ax) * t, ay + (by - ay) * t]) } }
    cut(0, 1, x, y, x + S, y); cut(1, 2, x + S, y, x + S, y + S); cut(2, 3, x + S, y + S, x, y + S); cut(3, 0, x, y + S, x, y)
    for (let i = 0; i + 1 < e.length; i += 2) d += `M${e[i].map((n) => n.toFixed(1)).join(' ')}L${e[i + 1].map((n) => n.toFixed(1)).join(' ')}`
  }
  return d
}
const house = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => `<path d="M${x + ((i * 17) % 43)} ${y + ((i * 29) % 31)}h7v5h-7z"/>`).join('')
const LAKE = 'M428 560C420 500 452 470 470 428C486 392 480 356 512 318C540 284 536 250 566 208C590 172 596 120 634 70C650 46 660 20 664 0H724C722 40 704 76 690 112C676 152 672 190 646 232C626 266 628 300 600 338C574 374 578 414 552 452C530 486 528 520 522 560Z'
const loopA = 'M96 168C120 92 236 66 312 112C382 152 398 236 342 292C286 350 168 344 116 290C82 254 82 214 98 164'
const loopB = 'M236 424C270 388 360 392 382 432C402 476 352 520 294 516C240 510 212 460 240 420'
export const map = (note: string, lake: string) => `<svg class="q-map" viewBox="0 0 800 560" aria-hidden="true"><path d="M0 0H800V560H0Z" fill="#d3dccb"/><path d="${heights()}" fill="none" stroke="#8a8f6c" stroke-width="1.100" opacity=".75"/>
  <path d="${LAKE}" fill="#a9c6cb"/><path d="${LAKE}" fill="none" stroke="#4f7f8c" stroke-width="2"/><path d="${LAKE}" fill="none" stroke="#7ba4ad" stroke-width="1.200" transform="translate(575 280) scale(.86 1) translate(-575 -280)"/>
  <path d="M0 236C70 230 130 250 190 214S330 206 400 262S470 330 492 372M190 214C210 300 250 390 300 452M300 452C330 500 330 530 326 560" fill="none" stroke="#6a5f4c" stroke-width="2.200" stroke-dasharray="9 5"/>
  <g fill="#2d2d26">${house(160, 194, 8)}${house(272, 170, 6)}${house(284, 438, 7)}${house(28, 474, 4)}${house(716, 262, 5)}</g>
  <text class="q-mt" transform="translate(506 482) rotate(-61)">${lake}</text><text class="q-ms" x="70" y="42">${note}</text>
  <g filter="url(#q-pencil)" fill="none" stroke="#2459ad" stroke-linecap="round"><path d="${loopA}" stroke-width="7"/><path d="${loopA}" stroke-width="3" opacity=".7" transform="translate(-5 5) rotate(.8 220 200)"/><path d="${loopB}" stroke-width="7"/><path d="${loopB}" stroke-width="3" opacity=".7" transform="translate(4 4)"/></g>
  <path d="M200 0V560M400 0V560M600 0V560M0 280H800" stroke="#5c6350" stroke-width="1" opacity=".28"/></svg>`
