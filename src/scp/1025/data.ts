// SCP-1025: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1025', name: { en: 'Encyclopedia of Diseases', 'pt-BR': 'Enciclopédia de Doenças' }, link: { id: '055', why: { en: 'Another file that changes whoever takes the notes.', 'pt-BR': 'Outra ficha que mexe com quem faz as anotações.' } }, cls: 'safe', author: 'Lasergoose', route: '/scp/1025', site: null, loc: [44.5, -73.2], hook: { en: 'Whoever reads it seems to fall ill. Every exam came back clean.', 'pt-BR': 'Quem lê parece adoecer. Todos os exames deram limpos.' } },
  room: { floor: 'near', act: x('Take notes behind the glass', 'Anote atrás do vidro'), line: x('Somebody reads a page, and you mark whatever looks like a symptom', 'Alguém lê uma página, e você risca o que parecer sintoma') },
  care: { stop: ['illness'] },
}
