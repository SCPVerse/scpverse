// The intern who shows newcomers around (G1, chosen by the owner on 27/12/2026). The same person of The Intern's Handbook:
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
 *  The head alone, for a balloon or a note. */
export const internHead = (f: Face = 'calm', look = 0) => `<g stroke="${INK}" stroke-width="22" fill="#fff" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="356" cy="245" rx="252" ry="234"/><g class="in-look"${look ? ` transform="translate(${look} 0)"` : ''}><g class="in-eyes" fill="${INK}" stroke="none"><circle cx="314" cy="260" r="30"/><circle cx="484" cy="260" r="30"/></g><g fill="none" stroke-width="20">${FACES[f]}</g></g></g>`
export const internFace = (f: Face = 'calm', cls = 'in-face') => `<svg class="${cls}" viewBox="84 -8 544 506" aria-hidden="true">${internHead(f)}</svg>`

interface Who { face?: Face; /** His arm reaches out to the right. */ give?: boolean; /** A colleague in overalls, with a mop, instead of him. */ suit?: string; /** Where the eyes go: to the right, up to 80. */ look?: number }
/** The whole person, 640 by 1150, feet at the bottom. */
export function person({ face = 'calm', give = false, suit, look }: Who = {}): string {
  const top = suit ?? '#fff'
  const legs = suit ?? '#4d4d4f'
  return `<g stroke="${INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="${top}">
    <path d="M192 1050q-42 16-38 66 4 28 46 28h112q24-2 24-80zM394 1056v62q4 28 46 28h98q42-4 34-52-8-34-52-40z" fill="#333"/>
    <path d="M164 790q190 34 396-8l-40 282-126-4-38-164-22 166-144-4z" fill="${legs}"/>
    <path d="M214 446q-66 30-94 112l44 240q190 32 394-14l18-150 46-26q-34-130-122-160-144 68-286-2z"/>
    ${give ? '<path d="M520 520q120 34 236 6l22 66q-120 50-240 26z"/><circle cx="800" cy="552" r="52" fill="#fff"/>' : `<path d="M552 556q34 140 54 196 34 44 14 86-32 32-62 10l4-150z" fill="#fff"/>`}
    ${suit ? '<path d="M250 470v320M462 470v316" fill="none" stroke-width="16"/><g class="in-mop"><path d="M70 470 34 1090" fill="none" stroke="#17110d" stroke-width="40"/><path d="M70 470 34 1090" fill="none" stroke="#c98d4e" stroke-width="18"/><path d="M-60 1140q10-76 94-80 84 6 92 80z" fill="#e9e2d2"/></g><ellipse cx="70" cy="700" rx="62" ry="50" fill="#fff"/><path d="M120 560 60 660" stroke-width="20"/>'
    : `<path d="M276 478 380 592 470 470" fill="none"/>${give ? '' : '<rect x="346" y="606" width="78" height="100" rx="8" fill="#ffc81e"/>'}<path d="M12 556 182 482l70 60-190 260z"/><path d="M58 570 286 528l54 300-230 38z" fill="#f0874a"/><g stroke="none">${emblem(214, 655, 118, INK)}</g><ellipse cx="140" cy="712" rx="100" ry="62"/>`}
  </g>${internHead(face, look)}`
}
/** A person standing in a drawing: x is where the middle of the head falls, y the floor, h the height. */
export const standing = (x: number, y: number, h: number, who: Who = {}, cls = '') => `<g class="${cls}"><g transform="translate(${(x - (356 * h) / 1150).toFixed(1)} ${(y - h).toFixed(1)}) scale(${(h / 1150).toFixed(4)})">${person(who)}</g></g>`
