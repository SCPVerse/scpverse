// The room: one aisle that goes back into the dark, a lamp on every fifth shelf and no roof, with the scroll unrolled along it.
// Seen from a standing man's height. k is 1 at the lower edge of the drawing and 0 where the aisle ends.
import { line, rng, tall } from './r4001-hand'

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t)))).join(' ')})`
const NIGHT = [9, 14, 27], WOOD = [116, 76, 47], PAPER = [212, 208, 192], DUSK = [38, 45, 62]
interface View { id: string; W: number; top: number; H: number; a: number; side: number; rows: number }
const VIEWS: View[] = [
  { id: 'w', W: 800, top: 150, H: 430, a: 1.1, side: 690, rows: 44 },
  { id: 't', W: 340, top: 128, H: 262, a: 0.77, side: 205, rows: 34 },
]

/** Bent over the edge of the paper, his finger on it. 110 by 100. */
const man = '<path fill="#2c3145" d="M2 100C-1 78 7 50 24 37 34 27 50 26 57 37 63 48 62 60 70 72 84 78 97 85 102 100Z"/><path fill="#5b5f76" d="M24 37C34 27 50 26 57 37 63 48 62 60 70 72 84 78 97 85 102 100H88C84 88 66 84 57 76 48 64 50 48 24 37Z"/><path fill="#c79a78" d="M47 25C44 13 53 5 62 8 69 11 71 18 70 24L67 31 55 33Z"/><path fill="#e4e2dc" d="M46 30C39 16 47 4 58 5 63 5 66 8 66 9 57 10 55 16 55 23ZM57 27C62 28 66 27 70 24 73 34 71 44 66 50 61 44 57 36 57 27Z"/><path d="M50 47C60 58 72 64 88 74" fill="none" stroke="#73778e" stroke-width="12" stroke-linecap="round"/><path d="M90 75 101 84" stroke="#c79a78" stroke-width="5" stroke-linecap="round"/>'

function room(v: View, text: string): string {
  const { W, H, top, a, side, id } = v, c = W / 2, m = H / 2.2, Z0 = 3.7
  const kOf = (z: number) => Z0 / z
  const floor = (k: number) => top + H * k, high = (k: number) => top + H * k - 2.8 * m * k
  const n = (q: number) => q.toFixed(1)
  const lamps: number[] = []
  let shelves = ''
  for (let j = 64; j >= -1; j--) {
    const z = 3.9 + j * 2.8, k1 = kOf(Math.max(1.9, z)), k2 = kOf(z + 0.8), lit = (j + 100) % 5 === 1, near = Math.min(...[0, 1, 2, 3, 4].map((q) => ((j + 100 + q) % 5 === 1 ? q : 9)), ...[1, 2].map((q) => ((j + 100 - q) % 5 === 1 ? q : 9)))
    const glow = [0.95, 0.42, 0.2, 0.1, 0.06][near] ?? 0.05
    if (lit) lamps.push(k1)
    for (const s of [-1, 1]) {
      const x1 = c + s * side * k1, x2 = c + s * side * k2, xo = c + s * 3000 * k1
      shelves += `<path fill="${mix(NIGHT, [32, 38, 56], 0.25 + glow * 0.5)}" d="M${n(x1)} ${n(high(k1))}H${n(xo)}V${n(floor(k1))}H${n(x1)}Z"/>`
      if (j < 14) shelves += `<path stroke="#050914" stroke-width="${n(5 * k1)}" d="${[1, 2, 3, 4, 5, 6, 7].map((q) => `M${n(x1)} ${n(high(k1) + (2.8 * m * k1 * q) / 8)}H${n(xo)}`).join('')}"/>`
      shelves += `<path fill="${mix(NIGHT, WOOD, glow)}" d="M${n(x1)} ${n(high(k1))}L${n(x2)} ${n(high(k2))}V${n(floor(k2))}L${n(x1)} ${n(floor(k1))}Z"/>`
      if (lit) {
        const y = floor(k1) - 2.05 * m * k1, x = x1 - s * 9 * k1 * (m / 195)
        shelves += `<ellipse cx="${n(x1 - s * m * 0.7 * k1)}" cy="${n(floor(k1))}" rx="${n(m * 1.9 * k1)}" ry="${n(m * 0.62 * k1)}" fill="url(#kp${id})"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(m * 1.25 * k1)}" fill="url(#kg${id})"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0.9, m * 0.05 * k1))}" fill="#fff0cf"/>`
      }
    }
  }
  const light = (k: number) => Math.max((k - 0.62) / 0.3, ...lamps.map((l) => 1 - Math.abs(Math.log(k / l)) * 2.6))
  const stops = Array.from({ length: 41 }, (_, i) => { const k = Math.max(0.012, i / 40); return `<stop offset="${(i / 40).toFixed(3)}" stop-color="${mix(DUSK, PAPER, 0.16 + 0.84 * light(k) * Math.min(1, 0.35 + k))}"/>` }).join('')
  // every day has its line, and the lines go on until nobody can read them
  const T = tall(text), wide = 0.8, r = rng(7)
  let days = ''
  for (let i = v.rows; i >= 0; i--) {
    const off = (r() - 0.5) * 0.05
    const to = (x: number, y: number): [number, number] => { const k = 1 / (1 + a * (0.05 + i * (T * wide + 0.062) + (T - y) * wide)); return [c + (x - 0.5 + off) * wide * W * k, top + H * k] }
    days += `<path opacity="${(0.94 - Math.min(0.34, i * 0.022)).toFixed(2)}" d="${line(text, 40 + i, to, i < 5 ? 4 : i < 12 ? 2 : 1, i < 12 ? 11 : 15)}"/>`
  }
  const k = id === 'w' ? 0.44 : 0.5, s = (m * k * 1.02) / 100
  return `<svg class="k-room is-${id}" viewBox="0 0 ${W} ${top + H}" aria-hidden="true"><defs>
    <radialGradient id="kg${id}"><stop offset="0" stop-color="#ffd694" stop-opacity=".85"/><stop offset=".16" stop-color="#eba962" stop-opacity=".42"/><stop offset=".5" stop-color="#b9713c" stop-opacity=".12"/><stop offset="1" stop-color="#b9713c" stop-opacity="0"/></radialGradient>
    <radialGradient id="kp${id}"><stop offset="0" stop-color="#d99a5c" stop-opacity=".5"/><stop offset="1" stop-color="#d99a5c" stop-opacity="0"/></radialGradient>
    <linearGradient id="ks${id}" x1="0" x2="0" y1="0" y2="1">${stops}</linearGradient></defs>
    ${shelves}
    <path fill="#050812" opacity=".5" d="M${c} ${top}L${W + 14} ${top + H}H-14Z"/><path fill="url(#ks${id})" d="M${c} ${top}L${W} ${top + H}H0Z"/>
    <g fill="#57241a">${days}</g>
    <g transform="translate(${n(c - (W / 2) * k - 97 * s)} ${n(floor(k) - 100 * s)}) scale(${s.toFixed(3)})"><ellipse cx="50" cy="100" rx="66" ry="9" fill="#04070f" opacity=".6"/>${man}</g></svg>`
}
export const rooms = (text: string) => VIEWS.map((v) => room(v, text)).join('')

const flame = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="k-flame"><path fill="#e8924a" d="M0 0C-15-4-15-22-4-36-2-42-2-48 1-54 5-42 14-30 13-16 12-5 7 0 0 0Z"/><path fill="#ffe2a6" d="M0-2C-8-5-8-16-1-26 5-18 8-14 7-9 6-3 3-2 0-2Z"/></g></g>`
const base = '<ellipse cx="60" cy="226" rx="50" ry="9" fill="#04070f" opacity=".55"/>'
/** The light he read by, in the order he saw it change; the last one is from after him. */
export const lights: Record<'torch' | 'candle' | 'oil' | 'bulb', string> = {
  torch: `${base}<path d="M60 128 26 226M60 128 94 226M60 128 62 230" stroke="#3a3f52" stroke-width="7" stroke-linecap="round"/><path fill="#7b5233" d="M50 86H70L65 176H55Z"/><path fill="#a98a62" d="M44 70C44 62 76 62 76 70L73 98H47Z"/><path d="M45 78 75 86M46 88 74 95" stroke="#6b4a30" stroke-width="3"/><path d="M42 126H78" stroke="#565c74" stroke-width="7" stroke-linecap="round"/>${flame(60, 70, 1.3)}`,
  candle: `${base}<path fill="#565c74" d="M22 214C22 204 98 204 98 214 98 226 82 232 60 232S22 226 22 214Z"/><path fill="#7a8099" d="M22 213C22 204 98 204 98 213 98 222 22 222 22 213Z"/><path fill="none" stroke="#565c74" stroke-width="7" d="M96 212C116 206 114 184 96 190"/><path fill="#ddd9cc" d="M45 118C49 112 72 112 76 118V210C72 216 50 216 45 210Z"/><path fill="#b9b6ae" d="M64 114C70 114 75 116 76 118V210C73 214 68 215 64 215Z"/><path fill="#f1eee4" d="M45 120C49 113 72 113 76 120 78 134 72 146 71 132 68 126 62 130 61 142 59 150 55 146 55 136 52 126 44 136 45 120Z"/><path d="M60 118V106" stroke="#2a2320" stroke-width="3"/>${flame(60, 110, 0.95)}`,
  oil: `${base}<path fill="#454b62" d="M26 222C30 210 90 210 94 222 92 232 28 232 26 222Z"/><path fill="#4c7f86" d="M32 178C32 160 88 160 88 178 88 202 74 214 60 214S32 202 32 178Z"/><path fill="#8dbabb" d="M38 176C40 168 52 166 56 166 46 172 44 184 48 200 40 194 37 186 38 176Z"/><path fill="#9a7b4a" d="M44 150H76L80 164H40Z"/><path fill="#c9a86c" d="M44 150H54L52 164H40Z"/><path fill="#cfe0e4" opacity=".26" d="M46 150C34 128 42 108 48 98L49 48H71L72 98C78 108 86 128 74 150Z"/><path fill="none" stroke="#cfe0e4" stroke-width="2.500" opacity=".75" d="M46 150C34 128 42 108 48 98L49 48H71L72 98C78 108 86 128 74 150"/>${flame(60, 149, 0.85)}`,
  bulb: `${base}<path fill="#d3d8de" d="M34 220C34 212 86 212 86 220V227H34Z"/><path d="M60 218V96C60 62 92 58 92 84" fill="none" stroke="#d3d8de" stroke-width="7" stroke-linecap="round"/><path fill="#eef1f4" d="M92 78C108 80 116 94 118 112H66C68 94 78 80 92 78Z"/><path fill="#fff" d="M74 112H110C108 124 78 124 74 112Z"/>`,
}
export const lamp = (k: keyof typeof lights) => `<div class="k-lamp is-${k}" aria-hidden="true"><svg viewBox="0 0 120 236">${lights[k]}</svg></div>`

/** One metre by one metre of carpet, cut and folded back. What is under it is only here, at the end. */
const bit = rng(5)
export const hole = `<svg class="k-hole" viewBox="0 0 640 600" aria-hidden="true"><defs>
  <filter id="kash" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".045 .06" numOctaves="5" seed="11" result="n"/><feDiffuseLighting in="n" surfaceScale="3.4" diffuseConstant="1.02" lighting-color="#c3c6c9"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting></filter>
  <filter id="kjute" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5 .08" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .17 0 0 0 0 .14 0 0 0 1.500 -.6"/></filter>
  <clipPath id="kcut"><path d="M92 240 520 226 560 566 62 584Z"/></clipPath><clipPath id="kflap"><path d="M92 240 520 226 572 40C430 20 230 34 66 62Z"/></clipPath>
  <linearGradient id="kfs" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#5f5a50"/><stop offset=".3" stop-color="#938b7a"/><stop offset="1" stop-color="#b0a792"/></linearGradient></defs>
  <path d="M92 240 84 612M520 226 566 618M40 586 596 565" stroke="#070b16" stroke-width="3"/>
  <g clip-path="url(#kcut)"><rect y="200" width="640" height="400" filter="url(#kash)"/><g fill="#2b2d31">${Array.from({ length: 90 }, () => { const x = 70 + bit() * 480, y = 280 + bit() * 290, w = 2 + bit() * bit() * 13, h = 1 + bit() * 3; return `<path opacity="${(0.35 + bit() * 0.5).toFixed(2)}" transform="rotate(${Math.round(bit() * 180)} ${x.toFixed(0)} ${y.toFixed(0)})" d="M${(x - w).toFixed(1)} ${y.toFixed(1)}l${w.toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}-${(w * 0.8).toFixed(1)} ${h.toFixed(1)}Z"/>` }).join('')}</g><path fill="#060a14" opacity=".62" d="M60 220H570V262C430 250 250 286 104 276L78 590H40Z"/><path d="M92 240 520 226 560 566" fill="none" stroke="#6f6757" stroke-width="13"/><path d="M92 240 62 584" stroke="#6f6757" stroke-width="13"/></g>
  <path fill="#04070f" opacity=".5" d="M60 74C230 40 430 28 592 54L540 236 100 250Z"/><g clip-path="url(#kflap)"><path fill="url(#kfs)" d="M40 0H600V260H40Z"/><rect width="640" height="260" filter="url(#kjute)" opacity=".7"/><path d="M92 240 520 226" stroke="#3c382f" stroke-width="16"/></g><path fill="none" stroke="#22304f" stroke-width="8" stroke-linejoin="round" d="M92 240 66 62C230 34 430 20 572 40L520 226"/></svg>`
