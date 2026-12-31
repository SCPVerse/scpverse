// P17: the recovered tape of an SCP, as a cassette you can press. Cheap on purpose: it knows which tapes exist and
// nothing about what is on them. cassetteFor(id) goes beside a title, tapeMark(id) on a cover. '' when there is no tape.
import { labelOf } from '../../data/label'
import './cassette.css'
import { getLang } from '../../i18n'
import { TAPES } from '../../data/tapes'
import { CARD } from '../../scp/all-card'
import { pick } from '../../scp/pick'

/** The stripe on each label, the same as on the shelf (/tapes). */
export const INK: Record<string, string> = pick(CARD, 'ink')
export const HAND = "'Segoe Print','Patrick Hand','Bradley Hand','Chalkboard SE','Fredoka',cursive"
export const hasTape = (id: string) => TAPES.includes(id)

/** The drawing, 96 × 60. `label` is written by hand on the paper. */
const drawn = (id: string, label: string, body = '#211f1e', edge = '#383533') => `<svg viewBox="0 0 96 60" aria-hidden="true" focusable="false"><rect x="1" y="1" width="94" height="58" rx="5" fill="${body}"/><path d="M20 59l4-11h48l4 11z" fill="${edge}"/><rect x="7" y="6" width="82" height="38" rx="2" fill="#f4efe0"/><path d="M7 8a2 2 0 0 1 2-2h78a2 2 0 0 1 2 2v3H7z" fill="${INK[id] ?? '#c4391f'}"/><text x="48" y="23.5" text-anchor="middle" font-family="${HAND}" font-weight="700" font-size="${id === '2521' ? 9 : 12.5}" fill="#23211d">${label}</text><rect x="22" y="27" width="52" height="14" rx="7" fill="#4a4541"/><g class="tpc-r"><circle cx="31" cy="34" r="5.2" fill="#f4efe0"/><path d="M31 29.5v9M27.1 31.7l7.8 4.6M27.1 36.3l7.8-4.6" stroke="#4a4541" stroke-width="1.7"/></g><g class="tpc-r"><circle cx="65" cy="34" r="5.2" fill="#f4efe0"/><path d="M65 29.5v9M61.1 31.7l7.8 4.6M61.1 36.3l7.8-4.6" stroke="#4a4541" stroke-width="1.7"/></g></svg>`

/** The cassette to pick up on a cover, beside the controller (src/ui/play-things.ts): a lighter body, that shows on black, and a rim in the ink of the page. */
export const tapeArt = (id: string) => drawn(id, id, '#3d3935', '#6b645c').replace('<svg ', '<svg class="pt-tape" ').replace('viewBox="0 0 96 60"', 'viewBox="-1 -1 98 62"').replace('><rect ', '><rect class="pt-rim" x="1" y="1" width="94" height="58" rx="5"/><rect ')

/** A link to the tape of this SCP: a cassette with its number written on it. */
export function cassetteFor(id: string): string {
  if (!hasTape(id)) return ''
  const en = getLang() === 'en'
  const mute = id === '2521'
  return `<a class="tpc" href="/tape/${id}" aria-label="${en ? `Watch the recovered tape of ${labelOf(id, 'en')}` : `Ver a fita recuperada ${id === '4000' ? 'da' : 'do'} ${labelOf(id, 'pt-BR')}`}">${drawn(id, mute ? '●● ●●●●● ●● ●' : id)}${mute ? '' : `<span aria-hidden="true">${en ? 'Play the tape' : 'Ver a fita'}</span>`}</a>`
}

/** The same cassette for the corner of a cover. It is not a link: the cover already is one. */
export const tapeMark = (id: string): string => (hasTape(id) ? `<i class="tpc-m">${drawn(id, id === '2521' ? '●●●' : id)}<span class="sr-only">${getLang() === 'en' ? ', has a tape' : ', tem fita'}</span></i>` : '')
