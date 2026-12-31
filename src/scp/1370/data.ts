// SCP-1370: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1370', name: { en: 'Pesterbot', 'pt-BR': 'Pesterbot' }, link: { id: '2006', why: { en: 'Another one who badly wants to be frightening.', 'pt-BR': 'Mais um que quer muito dar medo.' } }, cls: 'safe', author: 'Sorts', route: '/scp/1370', site: null, loc: [41.5, -81.7], signal: { en: 'SIGNAL: a flat voice threatening a houseplant', 'pt-BR': 'SINAL: uma voz sem emoção ameaçando uma planta' }, hook: { en: 'He has sworn to destroy you. First, help him up.', 'pt-BR': 'Ele jurou destruir você. Antes, ajude-o a levantar.' } },
  room: { floor: 'near', act: x('Lend a voice to a house plant', 'Dê voz a uma planta de vaso'), line: x('A small robot challenges whatever talks to him, and loses', 'Um robô pequeno desafia tudo o que fala com ele, e perde') },
  care: {},
}
