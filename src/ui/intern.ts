// The intern (G1, chosen by the owner on 27/12/2026). Since 28/12/2026 he is in two places only: the window of the gatehouse and the
// drawing of /foundation. The same person of The Intern's Handbook:
// round white head, two dots, a yellow badge, an orange folder. Serious from start to end. A SCPVerse creation.
import { emblem } from './place-signs'

const INK = '#17110d'
export type Face = 'calm' | 'worry' | 'oh' | 'glad'
const FACES: Record<Face, string> = {
  calm: '<path d="M378 336h58"/>',
  worry: '<path d="M302 214q42 4 62-28M436 186q22 30 66 24M376 334q30-24 60-2"/>',
  oh: '<path d="M300 192q30-20 62-8M436 184q34-10 64 12"/><ellipse cx="407" cy="340" rx="17" ry="22"/>',
  glad: '<path d="M374 326q32 28 64 0"/>',
}
/** The blink is a transform on the eyes, so where they look is on a group around them.
 *  The head alone. */
export const internHead = (f: Face = 'calm', look = 0) => `<g stroke="${INK}" stroke-width="22" fill="#fff" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="356" cy="245" rx="252" ry="234"/><g class="in-look"${look ? ` transform="translate(${look} 0)"` : ''}><g class="in-eyes" fill="${INK}" stroke="none"><circle cx="314" cy="260" r="30"/><circle cx="484" cy="260" r="30"/></g><g fill="none" stroke-width="20">${FACES[f]}</g></g></g>`

/** An arm is one line: a wide one in ink, and a narrower one in the colour of the sleeve on top of it. */
const line = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${more}/>`
const fist = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="46" fill="#fff"/>`
const SHIRT = 'M214 446q-50 26-66 112l16 240q190 32 394-14l14-226q-22-84-72-114-144 68-286-2z'
const FREE = 'M512 530Q622 640 608 786'
/** Bent at the elbow, round the folder, with the hand in front of it. */
const HOLD = 'M206 530Q58 636 80 738 98 806 232 778'
/** On the handle of the mop. */
const MOP = 'M206 530Q84 580 66 690'
/** The shirt and both arms, joined at the shoulders: the ink of everything first, then the cloth of everything. */
const torso = (left: string, c: string) => `<path d="${SHIRT}"/>${line(FREE, INK, 112)}${line(left, INK, 112)}<path d="${SHIRT}" stroke="none"/>${line(FREE, c, 72)}${line(left, c, 72)}${line('M530 626Q560 690 557 784', INK, 26)}`
const FROM = ' pathLength="100" stroke-dasharray="0 7 100" stroke-linecap="butt"'
const folder = `<path d="M96 600 312 562l48 276-218 38z" fill="#f0874a"/><g stroke="none">${emblem(248, 655, 118, INK)}</g>${line(HOLD, INK, 112, FROM)}<circle cx="232" cy="778" r="56" fill="${INK}" stroke="none"/>${line(HOLD, '#fff', 72, FROM)}<circle cx="232" cy="778" r="36" stroke="none"/>`

/** The cleaning staff wear a cap, so nobody takes them for him. */
const cap = (c: string) => `<g stroke="${INK}" stroke-width="20" stroke-linejoin="round"><path d="M106 206Q96-16 352-22t254 214q-250-58-500 14z" fill="${c}"/><path d="M452 150q176-20 250 62-112 26-262-2z" fill="#8f3d10"/><path d="M300 40h92v64h-92z" fill="#fff3da" stroke-width="12"/></g>`

interface Who { face?: Face; /** A colleague in overalls, with a mop, instead of him. */ suit?: string; /** Where the eyes go: to the right, up to 80. */ look?: number }
/** The whole person, 640 by 1150, feet at the bottom. */
export function person({ face = 'calm', suit, look }: Who = {}): string {
  return `<g stroke="${INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="${suit ?? '#fff'}">
    <path d="M192 1050q-42 16-38 66 4 28 46 28h112q24-2 24-80zM394 1056v62q4 28 46 28h98q42-4 34-52-8-34-52-40z" fill="#333"/>
    <path d="M164 790q190 34 396-8l-40 282-126-4-38-164-22 166-144-4z" fill="${suit ?? '#4d4d4f'}"/>
    ${suit ? `${torso(MOP, suit)}<path d="M250 470v320M462 470v316" fill="none" stroke-width="16"/><g class="in-mop">${line('M70 470 34 1090', INK, 40)}${line('M70 470 34 1090', '#c98d4e', 18)}<path d="M-60 1140q10-76 94-80 84 6 92 80z" fill="#e9e2d2"/></g>${fist(60, 700)}${fist(607, 790)}`
    : `${torso(HOLD, '#fff')}<path d="M276 478 380 592 470 470" fill="none"/><rect x="346" y="606" width="78" height="100" rx="8" fill="#ffc81e"/>${folder}`}
  </g>${internHead(face, look)}${suit ? cap(suit) : ''}`
}
/** A person standing in a drawing: x is where the middle of the head falls, y the floor, h the height. */
export const standing = (x: number, y: number, h: number, who: Who = {}, cls = '') => `<g class="${cls}"><g transform="translate(${(x - (356 * h) / 1150).toFixed(1)} ${(y - h).toFixed(1)}) scale(${(h / 1150).toFixed(4)})">${person(who)}</g></g>`
