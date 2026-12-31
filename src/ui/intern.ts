// The intern (G1, chosen by the owner on 27/12/2026). Since 28/12/2026 he is in two places only: the window of the gatehouse and the
// drawing of /foundation. The same person of The Intern's Handbook:
// round white head, two dots, a yellow badge, an orange folder. Serious from start to end. A SCPVerse creation.
// 30/12/2026 (AR1): no black outline. Light comes from the left; every volume has its shaded side, painted in colour.
import { emblem } from './place-signs'

const INK = '#1d1512'
/** White cloth, its shade, and the shade of the white head. */
const W = '#fdf7ea', HS = '#d8cdbd'
/** His shirt is a pale blue, so the white head stands off it. */
const B = '#d3e1e4', BS = '#93aeb6'
export type Face = 'calm' | 'worry' | 'oh' | 'glad'
const FACES: Record<Face, string> = {
  calm: '<path d="M380 338h54"/>',
  worry: '<path d="M302 214q42 4 62-28M436 186q22 30 66 24M376 338q30-24 60-2"/>',
  oh: '<path d="M300 192q30-20 62-8M436 184q34-10 64 12"/><ellipse cx="407" cy="344" rx="17" ry="22"/>',
  glad: '<path d="M374 328q32 28 64 0"/>',
}
/** The blink is a transform on the eyes, so where they look is on a group around them.
 *  The head alone. */
export const internHead = (f: Face = 'calm', look = 0) => `<g><ellipse cx="356" cy="245" rx="258" ry="240" fill="${W}"/><path d="M462 26A258 240 0 0 1 356 485 258 240 0 0 1 176 417 250 226 0 0 0 462 26z" fill="${HS}"/><g class="in-look"${look ? ` transform="translate(${look} 0)"` : ''}><g class="in-eyes" fill="${INK}"><circle cx="314" cy="260" r="29"/><circle cx="484" cy="260" r="29"/></g><g fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">${FACES[f]}</g></g></g>`

/** An arm is one line of cloth, with a second one inside it on the side the light does not reach. */
const line = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`
const sleeve = (d: string, c: string, s: string) => `${line(d, s, 88)}<g transform="translate(-9 -5)">${line(d, c, 68)}</g>`
const fist = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="43" fill="${HS}"/><circle cx="${cx - 7}" cy="${cy - 6}" r="34" fill="${W}"/>`
const SHIRT = 'M214 446q-50 26-66 112l16 240q190 32 394-14l14-226q-22-84-72-114-144 68-286-2z'
const FREE = 'M512 530Q622 640 608 786'
/** Bent at the elbow, round the folder, with the hand in front of it. */
const HOLD = 'M206 530Q58 636 80 738 98 806 232 778'
/** On the handle of the mop. */
const MOP = 'M206 530Q84 580 66 690'
const torso = (left: string, c: string, s: string) => `${sleeve(FREE, c, s)}<path d="${SHIRT}" fill="${c}"/><path d="M500 444q50 30 72 114l-14 226q-60 15-122 21Q520 640 456 462q24-7 44-18z" fill="${s}"/><path d="M190 470q160 96 330 4l-20-30q-144 68-286-2z" fill="${s}"/>${sleeve(left, c, s)}`
const folder = `<path d="M96 600 312 562l48 276-218 38z" fill="#b9551f"/><path d="M84 590 300 552l48 276-218 38z" fill="#f0874a"/><path d="M84 590 300 552l6 34L90 624z" fill="#f7a56f"/>${emblem(224, 680, 112, '#5b2408')}${line('M206 740Q150 800 232 778', BS, 70)}${fist(236, 778)}`

/** The cleaning staff wear a cap, so nobody takes them for him. */
const cap = (c: string, s: string) => `<path d="M106 206Q96-16 352-22t254 214q-250-58-500 14z" fill="${c}"/><path d="M430-10q172 44 176 202-60-14-120-20Q500 70 430-10z" fill="${s}"/><path d="M452 150q176-20 250 62-112 26-262-2z" fill="#7a340d"/><path d="M296 36h100v72H296z" fill="#fff3da"/><path d="M296 96h100v12H296z" fill="#d9c9a8"/>`
const darker = (hex: string, a = 0.24) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + 14 * a).toString(16).padStart(2, '0')).join('')}`

interface Who { face?: Face; /** A colleague in overalls, with a mop, instead of him. */ suit?: string; /** Where the eyes go: to the right, up to 80. */ look?: number }
/** The whole person, 640 by 1150, feet at the bottom. */
export function person({ face = 'calm', suit, look }: Who = {}): string {
  const s = suit ? darker(suit) : '', legs = suit ?? '#4b4f63', shade = suit ? s : '#383b4d'
  return `<g><path d="M192 1050q-42 16-38 66 4 28 46 28h112q24-2 24-80zM394 1056v62q4 28 46 28h98q42-4 34-52-8-34-52-40z" fill="${INK}"/><path d="M160 1122h170v22H200q-34 0-40-22zM396 1124h176q-6 20-34 22h-98q-38 0-44-22z" fill="#5c4a3e"/>
    <path d="M164 790q190 34 396-8l-40 282-126-4-38-164-22 166-144-4z" fill="${legs}"/><path d="M460 796q52-6 100-14l-40 282-126-4-10-44 44 0q30-110 32-220zM260 806h64l32 90-22 166-60-2q10-150-14-254z" fill="${shade}"/>
    ${suit ? `${torso(MOP, suit, s)}<path d="M242 470h22v324h-22zM452 466h22v320h-22z" fill="${s}"/><path d="M300 610h110v84H300z" fill="${s}"/><g class="in-mop">${line('M70 470 34 1090', '#8d5a2b', 24)}${line('M66 470 30 1090', '#c98d4e', 12)}<path d="M-60 1140q10-76 94-80 84 6 92 80z" fill="#e9e2d2"/><path d="M34 1060q84 6 92 80H70q0-50-36-80z" fill="#c4bba8"/></g>${fist(60, 700)}${fist(607, 790)}`
    : `${torso(HOLD, B, BS)}<path d="M282 478 380 588 466 470" fill="none" stroke="#1f6d68" stroke-width="18" stroke-linejoin="round"/><rect x="342" y="586" width="84" height="110" rx="8" fill="#d99a12"/><rect x="338" y="582" width="84" height="108" rx="8" fill="#ffc81e"/><circle cx="380" cy="618" r="17" fill="#fff6d8"/><path d="M354 652h52v9h-52zM354 668h36v8h-36z" fill="#8a5c06"/>${fist(607, 790)}${folder}`}
  </g>${internHead(face, look)}${suit ? cap(suit, s) : ''}`
}
/** A person standing in a drawing: x is where the middle of the head falls, y the floor, h the height. */
export const standing = (x: number, y: number, h: number, who: Who = {}, cls = '') => `<g class="${cls}"><g transform="translate(${(x - (356 * h) / 1150).toFixed(1)} ${(y - h).toFixed(1)}) scale(${(h / 1150).toFixed(4)})">${person(who)}</g></g>`
