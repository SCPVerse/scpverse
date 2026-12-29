// R23: the first day has an end, and the next one starts somewhere. The notice on the board says that four rooms are
// short of people. The names and what one does there come from src/data/rooms.ts.
import './next-shift.css'
import type { Lang } from '../i18n'
import { rooms } from '../data/rooms'
import { icons } from './icons'
import { tr as x } from './room'

const ROOMS = ['/shift', '/dispatch', '/cameras', '/bench']
const H = x('Tomorrow four rooms are short of people. Which one is yours?', 'Amanhã falta gente em quatro salas. Qual é a sua?')
export const nextShift = (L: Lang): string => {
  const rs = ROOMS.map((h) => rooms.find((r) => r.href === h)!)
  return `<section class="nx" aria-labelledby="nx-h"><h2 id="nx-h">${H[L]}</h2><ul>${rs.map((r) => `<li><a href="${r.href}" data-off><b>${r.name[L]}</b><span>${r.act[L]}</span>${icons.arrow}</a></li>`).join('')}</ul></section>`
}
