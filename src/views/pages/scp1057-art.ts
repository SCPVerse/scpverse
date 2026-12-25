// SCP-1057: what stands still around the tank. The gallery wall, the walkway with its bucket, the two people, the things
// on the steel shelf, and three drawings of him by people who also saw nothing.
export type Stroke = [number, number][]
const f1 = (v: number) => v.toFixed(1)

/** Bottle-green tiles, one lamp rail, a walkway that ends over the water. */
export function gallery(W: number, H: number, o: { top: number; u: number; beam: number; tall: boolean; deck: number }): string {
  const { top, u, beam, tall, deck } = o
  const s = tall ? 34 : 46
  const y = top - 0.36 * u
  const post = (x: number) => `<path d="M${f1(x)} ${f1(y)}V${f1(y - 0.95 * u)}" stroke="#d9b32c" stroke-width="${tall ? 4 : 5}"/>`
  const n = Math.max(2, Math.round(deck / (1.15 * u)))
  const step = (deck - 14) / n
  let drip = ''
  for (let i = 0; i < W / 170; i++) drip += `<path d="M${f1(((i * 173) % W) + 22)} ${f1(top - (14 + ((i * 37) % 60)))}V${top}" stroke="#7fae98" stroke-width="3" opacity=".28"/>`
  return `<defs><pattern id="ab1057-t" width="${s * 2}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s * 2}" height="${s}" fill="#2f6353"/><path d="M0 ${s - 1}H${s * 2}M${s} 0V${s / 2}M0 ${s / 2}H${s * 2}M${s / 2} ${s / 2}V${s}M${s * 1.5} ${s / 2}V${s}" stroke="#24503f" stroke-width="2"/><path d="M3 4H${s - 5}M${s / 2 + 4} ${s / 2 + 4}H${s * 1.5 - 5}" stroke="#467c6a" stroke-width="2"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="#2f6353"/><rect width="${W}" height="${top + 4}" fill="url(#ab1057-t)"/>
  <rect y="${f1(top - 1.5 * u)}" width="${W}" height="${f1(1.5 * u)}" fill="#a9d79a" opacity=".1"/><rect y="${f1(top - 0.7 * u)}" width="${W}" height="${f1(0.7 * u)}" fill="#c6ec9f" opacity=".13"/>${drip}
  <rect y="${beam - 9}" width="${W}" height="11" fill="#d9b32c"/><rect y="${beam - 9}" width="${W}" height="3" fill="#f3d867"/><rect y="${beam + 2}" width="${W}" height="4" fill="#8d7012"/>
  ${Array.from({ length: n + 1 }, (_, i) => post(8 + i * step)).join('')}
  <path d="M0 ${f1(y - 0.95 * u)}H${f1(8 + n * step)}M0 ${f1(y - 0.5 * u)}H${f1(8 + n * step)}" stroke="#d9b32c" stroke-width="${tall ? 4 : 5}" fill="none"/>`
}
/** The walkway itself: it goes in front of the feet. */
export function deckArt(o: { top: number; u: number; deck: number }): string {
  const { top, u, deck } = o
  const y = top - 0.36 * u
  let hole = ''
  for (let i = 0; i < deck / 18 - 1; i++) hole += `<path d="M${10 + i * 18} ${f1(y + 7)}l6 ${f1(0.13 * u)}" stroke="#4c5f59" stroke-width="4"/>`
  return `<rect x="0" y="${f1(y - 3)}" width="${f1(deck)}" height="${f1(0.22 * u)}" fill="#a3b5ad"/><rect x="0" y="${f1(y - 3)}" width="${f1(deck)}" height="5" fill="#dbe6dd"/>${hole}<rect x="${f1(deck - 7)}" y="${f1(y - 3)}" width="7" height="${f1(0.22 * u)}" fill="#d9b32c"/><path d="M0 ${f1(y + 0.22 * u)}H${f1(deck)}" stroke="#4c5f59" stroke-width="4"/>`
}

const arm = (cls: string, x: number, y: number, up: string, low: string, a: number, b: number, extra = '') => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y}V${y + a}" stroke="${up}" stroke-width="13" stroke-linecap="round"/><g class="${cls}2" style="transform-origin:${x}px ${y + a}px"><path d="M${x} ${y + a}V${y + a + b}" stroke="${low}" stroke-width="10.500" stroke-linecap="round"/><circle cx="${x}" cy="${y + a + b + 5}" r="6.500" fill="var(--sk)"/>${extra}</g></g>`

/** Forty-five, rubber waders, a pencil in her hair. She has named him and denies it. */
export const keeper = `<svg viewBox="0 0 120 184" aria-hidden="true" style="--sk:#b87850">
  <ellipse cx="54" cy="180" rx="32" ry="4" fill="#132a22" opacity=".4"/>
  ${arm('ab-ka', 40, 66, '#c9bfa6', '#c9bfa6', 25, 20)}
  <path d="M40 118L39 160H55L56 122zM58 122L60 160H76L74 116z" fill="#e2b21f"/><path d="M58 122L60 160H67L64 120z" fill="#c59512"/>
  <path d="M37 156H56V178H32Q31 170 37 168zM58 156H77V168Q87 170 86 178H58z" fill="#1d3a31"/><path d="M32 176H56M58 176H86" stroke="#0f211b" stroke-width="4"/>
  <path d="M34 66Q36 56 50 55H62Q74 56 76 68L78 122H36z" fill="#e6dcc3"/><path d="M36 74H76M36 84H77M36 94H77M36 104H77" stroke="#b9493a" stroke-width="4.500" opacity=".9"/>
  <path d="M40 84H73L77 126H36z" fill="#efc22f"/><path d="M40 84H48L45 126H36z" fill="#d1a01a"/><path d="M42 85L46 57M71 85L66 57" stroke="#d1a01a" stroke-width="5"/><rect x="48" y="92" width="18" height="13" rx="2" fill="#d1a01a"/><path d="M51 88V101" stroke="#d8482f" stroke-width="3.500"/>
  <g class="ab-kh" style="transform-origin:56px 54px"><path d="M50 46H63V58Q56 62 50 58z" fill="#a0653f"/>
    <path d="M42 30Q42 12 58 12Q75 12 75 30Q76 34 79 38L75 40Q75 51 62 51Q44 50 42 30z" fill="#b87850"/>
    <path d="M40 34Q34 8 58 7Q74 7 76 20Q64 24 56 20Q53 30 50 34Q48 30 45 32Q45 38 48 42Q43 42 40 34z" fill="#6d665c"/><circle cx="41" cy="14" r="9" fill="#6d665c"/><path d="M31 5L52 20" stroke="#e2b21f" stroke-width="3"/>
    <circle cx="67" cy="31" r="2" fill="#22150e"/><path d="M62 25Q66 22 71 25" stroke="#4a443c" stroke-width="2.500" fill="none"/><path class="ab-km" d="M64 43Q69 44 72 41" stroke="#5b2d1a" stroke-width="2.200" fill="none"/><path d="M58 38q3 3 6 1" stroke="#a0653f" stroke-width="2" fill="none"/></g>
  ${arm('ab-kb', 70, 67, '#e6dcc3', '#e6dcc3', 25, 20, '<path class="ab-kp" d="M61 113q9 7 18 0l-1 8q-8 5 -16 0z" fill="#1c1c1c"/>')}
</svg>`

/** Twenty, first month, keeps well back from the edge. */
export const trainee = `<svg viewBox="0 0 120 184" aria-hidden="true" style="--sk:#7d4c30">
  <ellipse cx="54" cy="180" rx="28" ry="4" fill="#132a22" opacity=".4"/>
  <g class="ab-tb" style="transform-origin:54px 176px">
  ${arm('ab-ta', 40, 66, '#2f5c86', '#2f5c86', 26, 22)}
  <path d="M41 112L40 168H52L56 122L62 168H74L70 112z" fill="#3a6f9e"/><path d="M41 112L40 168H46L50 114z" fill="#2f5c86"/>
  <path d="M34 178Q34 167 42 166H54V178zM60 166H72Q84 168 84 178H60z" fill="#231d1a"/>
  <path d="M35 66Q38 56 50 55H61Q72 57 73 68L72 118H39z" fill="#3a6f9e"/><path d="M35 66Q38 56 50 55L46 118H39z" fill="#2f5c86"/><path d="M57 56V118" stroke="#264a6c" stroke-width="2"/><path d="M50 55L56 64L63 55" fill="#f1ead9"/>
  <g class="ab-th" style="transform-origin:56px 54px"><path d="M50 46H62V57Q56 61 50 57z" fill="#6a3f27"/><path d="M43 30Q43 13 58 13Q73 13 73 30Q74 34 77 38L73 40Q73 50 61 50Q45 49 43 30z" fill="#7d4c30"/>
    <g fill="#1b1512"><circle cx="46" cy="18" r="7"/><circle cx="54" cy="11" r="8"/><circle cx="64" cy="10" r="7"/><circle cx="71" cy="16" r="6"/><circle cx="42" cy="26" r="5"/></g>
    <circle cx="66" cy="30" r="6.500" fill="#e9f3ec" stroke="#1b1512" stroke-width="2"/><path d="M59 30L46 28" stroke="#1b1512" stroke-width="2"/><circle cx="67" cy="30" r="2" fill="#120c09"/><path d="M61 21Q66 17 72 20" stroke="#1b1512" stroke-width="2.200" fill="none"/><ellipse class="ab-tm" cx="67" cy="43" rx="3" ry="1.500" fill="#3a1a10"/></g>
  <g transform="rotate(-9 62 92)"><rect x="50" y="74" width="30" height="38" rx="2" fill="#8a5a34"/><rect x="53" y="79" width="24" height="30" fill="#fbf8ea"/><path d="M56 85H74M56 91H74M56 97H68" stroke="#8fa39b" stroke-width="2"/><rect x="59" y="71" width="12" height="7" rx="2" fill="#c9d6d0"/></g>
  <path d="M69 68L78 90L62 98" stroke="#3a6f9e" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="60" cy="99" r="6.500" fill="#7d4c30"/></g>
</svg>`

export const bucket = `<svg viewBox="0 0 80 74" aria-hidden="true"><path d="M8 20Q40 -16 72 20" stroke="#6c7f77" stroke-width="4" fill="none"/><ellipse cx="40" cy="22" rx="34" ry="8" fill="#51645d"/><path d="M6 22H74L66 70Q40 78 14 70z" fill="#c4d1ca"/><path d="M6 22H24L28 73Q20 72 14 70z" fill="#94a79e"/><path d="M9 40Q40 48 71 40M12 58Q40 66 68 58" stroke="#7b8f86" stroke-width="3" fill="none"/></svg>`

export const syringe = `<svg viewBox="0 0 44 92" aria-hidden="true"><path d="M22 66V90" stroke="#dbe6dd" stroke-width="2.500"/><rect x="17" y="60" width="10" height="8" fill="#c9d6d0"/><rect x="11" y="22" width="22" height="40" rx="2" fill="#f4f8ee"/><rect class="ab-ink" x="13" y="32" width="18" height="28" fill="var(--c)"/><path d="M13 40h6M13 47h8M13 54h6" stroke="#20382f" stroke-width="1.800"/><rect x="13" y="28" width="18" height="5" fill="#20382f"/><path d="M22 28V8" stroke="#dbe6dd" stroke-width="5"/><rect x="10" y="3" width="24" height="6" rx="2" fill="#dbe6dd"/><path d="M6 23H38" stroke="#dbe6dd" stroke-width="5" stroke-linecap="round"/></svg>`

/** A knife switch, the kind that says where it is from the other side of a room. */
export const knife = `<svg viewBox="0 0 74 74" aria-hidden="true"><rect x="2" y="2" width="70" height="70" rx="5" fill="#e9eee4"/><rect x="2" y="2" width="70" height="70" rx="5" fill="none" stroke="#51645d" stroke-width="3"/><rect x="22" y="10" width="7" height="13" fill="#c08a2a"/><rect x="45" y="10" width="7" height="13" fill="#c08a2a"/><rect x="22" y="46" width="7" height="16" fill="#8f6418"/><rect x="45" y="46" width="7" height="16" fill="#8f6418"/><g class="ab-knife"><path d="M25.500 52V14M48.500 52V14" stroke="#d99f38" stroke-width="6"/><rect x="20" y="14" width="34" height="6" fill="#20382f"/><rect x="32" y="2" width="10" height="16" rx="4" fill="#d8482f"/></g></svg>`

/** Three that are already done, for whoever cannot or will not draw. All of them leave the middle blank. 0..1 of the sheet. */
export const DONE: Stroke[][] = [
  // the trainee, careful, with his tongue out
  [[[0.07, 0.52], [0.09, 0.45], [0.15, 0.4], [0.24, 0.36], [0.33, 0.35], [0.38, 0.22], [0.42, 0.15], [0.43, 0.36], [0.55, 0.4], [0.68, 0.44], [0.7, 0.39], [0.73, 0.45], [0.84, 0.47], [0.9, 0.34], [0.95, 0.2], [0.94, 0.38], [0.91, 0.5], [0.93, 0.66], [0.86, 0.53], [0.74, 0.55], [0.7, 0.61], [0.68, 0.57], [0.56, 0.62], [0.52, 0.7], [0.48, 0.65], [0.36, 0.67], [0.32, 0.8], [0.25, 0.67], [0.14, 0.62], [0.08, 0.57], [0.07, 0.52]]],
  // night shift, two seconds, with a lot of tail
  [[[0.14, 0.55], [0.3, 0.4], [0.5, 0.36], [0.7, 0.44], [0.86, 0.3]], [[0.14, 0.55], [0.3, 0.66], [0.5, 0.66], [0.7, 0.54], [0.86, 0.72], [0.8, 0.5], [0.86, 0.3]], [[0.42, 0.37], [0.5, 0.18], [0.54, 0.37]]],
  // accounting: the tank, as invoiced
  [[[0.12, 0.2], [0.88, 0.2], [0.88, 0.8], [0.12, 0.8], [0.12, 0.2]], [[0.12, 0.3], [0.24, 0.28], [0.36, 0.31], [0.5, 0.28], [0.64, 0.31], [0.76, 0.28], [0.88, 0.3]]],
]
/** Strokes as an SVG of a sheet twice as wide as it is tall. */
export const sheet = (s: Stroke[], w = 3, cls = '') => `<svg viewBox="0 0 200 100" class="${cls}" aria-hidden="true"><path d="${s.map((l) => l.map(([a, b], i) => `${i ? 'L' : 'M'}${f1(a * 200)} ${f1(b * 100)}`).join('')).join('')}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
