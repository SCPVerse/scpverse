// P17: the recovered tape of an SCP, as a cassette you can press. Cheap on purpose: it knows which tapes exist and
// nothing about what is on them. cassetteFor(id) goes beside a title, tapeMark(id) on a cover. '' when there is no tape.
import { labelOf } from '../../data/label'
import './cassette.css'
import { getLang } from '../../i18n'
import { TAPES } from '../../data/tapes'

/** The stripe on each label, the same as on the shelf (/tapes). */
export const INK: Record<string, string> = { '173': '#c4391f', '093': '#a3301c', '914': '#a8782c', '999': '#e07a10', '4666': '#1f4a7a', '895': '#3e6b4f', '087': '#4d5b46', '055': '#8a9097', '426': '#d32f1e', '096': '#8fa3ad', '079': '#6f3b22', '2521': '#0b4da0', '294': '#8c1c2b', '1171': '#17302f', '3008': '#3b2a55', '2317': '#a81f17', '662': '#5f7f86', '2006': '#d9a400', '5031': '#2f8f7a', '330': '#0f7a52', '2295': '#c2577f', '1762': '#6f5aa8', '939': '#b8574a', '1437': '#2f8f86', '4999': '#a58f6c', '106': '#4a3a2c', '682': '#6f7f1c', '3001': '#2c3566', '2950': '#8a7a55', '348': '#5f8fc4', '049': '#a08cc8', '1370': '#2f6a47', '1025': '#2e7559', '5000': '#b4522b', '990': '#5a78c0', '3000': '#2b7f7a', '1230': '#2f8a4c', '085': '#b5402c', '1295': '#d98a5f', '507': '#8a6fc4', '529': '#e0a62c', '105': '#2e6a86', '504': '#c8452e', '261': '#c2185b', '423': '#2b4a8f', '1867': '#1f7f86', '168': '#b3c23a', '871': '#e58ba0', '3355': '#caa06a', '073': '#c3d0de', '1342': '#f3dc7a', '1057': '#8e3fd0', '1313': '#8a4a1e', '3740': '#3fb4c4', '1281': '#9fd0e6', '1296': '#7fc4e8', '184': '#a9d8a0', '1032': '#b9bec6', '500': '#ff5468', '4000': '#eadfc6', '066': '#7a4aa0', '179': '#f7b98a', '131': '#d8702a', '1000': '#a8763c', '033': '#f0e2bf', '1609': '#8a5a34', '458': '#c8452e', '1499': '#93a889', '2337': '#ee7d22', '005': '#c8912f', '2256': '#8fb0c4', '038': '#e0526b', '738': '#7a3fae', '2602': '#9c3f2c', '2952': '#7ed0b0', '1193': '#f5c518', '1983': '#d3b5f2', '1440': '#33172b', '701': '#55555f', '1733': '#3d5bff', '1689': '#b98a4a', '015': '#4f8f7d', '2399': '#c4552f', '063': '#5f9fc9', '860': '#2b62c4', '527': '#e0a020', '2000': '#c4851a', '978': '#d3262e', '2800': '#2f7d57', '3309': '#6a3fc0', '1678': '#8fa35a', '035': '#8a2444', '143': '#c65f82', '343': '#7fa88f', '650': '#a3253f', '018': '#f0301f', '109': '#7f9fb0', '714': '#2f9e6e', '120': '#ff8fb4', '169': '#1c6f6a', '2264': '#f0bd1e', '920': '#4f9b37' }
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
