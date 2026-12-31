// The two things somebody can pick up on the cover of an SCP: the game, as a controller, and the tape, as a cassette (the owner, 29/12/2026).
// One piece, used by every cover and by the end of every page that has a game (front.ts). Both belong to the same family: dark body, a label
// written by hand and the stripe of that SCP. The body is always the same, so it is recognised anywhere; the button on the right is drawn
// from the story of each one.
// A button is a list of marks on 24 × 24: `letter colour?: path`, separated by `;`
//   f filled · s line · h hole (the colour of the body) · l dark line · c x,y,r dot · d x,y,r dark dot · o x,y,r ring
import './play-things.css'
import { CARD } from '../scp/all-card'
import { pick } from '../scp/pick'
import { HAND, INK } from '../views/tapes/cassette'

const CREAM = '#f4efe0', BODY = '#3d3935', EDGE = '#6b645c'
const PAD: Record<string, string> = pick(CARD, 'button')
/** Two eyes that never close together: they blink, one at a time, when the hand comes near. */
const EYES = `<g class="pt-eye"><path d="M.500 8Q6.500 .500 12.500 8 6.500 15.500 .500 8z" fill="${CREAM}"/><circle cx="6.500" cy="8" r="2.700" fill="#211f1e"/></g><g class="pt-lid" fill="none" stroke="${CREAM}" stroke-width="1.800" stroke-linecap="round"><path d="M12.500 16q5.500 5 11 0M14.500 19.200l-1.200 2.200M18 20.300v2.600M21.500 19.200l1.200 2.200"/></g>`
const PLAIN = 'c:7,16,4;c:17,8,4'

const mark = (m: string): string => {
  const [, k, col, d] = /^(\w)(#\w+)?:(.*)$/.exec(m)!
  const c = col ?? CREAM
  if (k === 'f') return `<path d="${d}" fill="${c}"/>`
  if (k === 'h') return `<path d="${d}" fill="${BODY}"/>`
  if (k === 's' || k === 'l') return `<path d="${d}" fill="none" stroke="${k === 'l' ? BODY : c}" stroke-width="${k === 'l' ? 1.5 : 2}" stroke-linecap="round" stroke-linejoin="round"/>`
  if (k === 'w') return `<path d="${d}" stroke="${c}" stroke-width="4.600"/>`
  const [x, y, r] = d.split(',')
  return `<circle cx="${x}" cy="${y}" r="${r}" ${k === 'o' ? `fill="none" stroke="${c}" stroke-width="2"` : `fill="${k === 'd' ? BODY : c}"`}/>`
}
const SHAPE = 'M29 9h38c3 0 5 1.500 8 1.500 11 0 17 10 19 27 1.500 14-4 21-11 21-6 0-9-5-13-11-2-3-4-4-8-4H34c-4 0-6 1-8 4-4 6-7 11-13 11-7 0-12.500-7-11-21 2-17 8-27 19-27 3 0 5-1.500 8-1.500z'
const num = (id: string) => (id === '2521' ? '●●●' : id)

/** The controller of an SCP. */
export const padArt = (id: string): string => `<svg class="pt-pad" viewBox="-1 -14 98 74" aria-hidden="true" focusable="false"><path d="M48 10C48-2 58-1 58-14" fill="none" stroke="${EDGE}" stroke-width="3.400"/><path class="pt-rim" d="${SHAPE}"/><path d="${SHAPE}" fill="${BODY}"/><path d="M29 9h38c3 0 5 1.500 8 1.500 7 0 12 4 15 11C84 16 78 15 72 15H24c-6 0-12 1-18 6.500 3-7 8-11 15-11 3 0 5-1.500 8-1.500z" fill="${EDGE}"/><rect x="35" y="18" width="26" height="17" rx="2" fill="${CREAM}"/><path d="M35 20a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v2.500H35z" fill="${INK[id] ?? '#c4391f'}"/><text x="48" y="32" text-anchor="middle" font-family="${HAND}" font-weight="700" font-size="${id.length > 3 ? 7.5 : 9}" fill="#23211d">${num(id)}</text><path d="M18.500 21h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="${CREAM}"/><g class="pt-btn" transform="translate(65.500 18.500)">${id === '173' ? EYES : (PAD[id] ?? PLAIN).split(';').map(mark).join('')}</g></svg>`
/** SCPs whose controller has a button of its own. */
export const ownPad = (id: string) => id === '173' || id in PAD
