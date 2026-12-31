// SCP-920: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '920', name: { en: 'Mr. Lost', 'pt-BR': 'Sr. Perdido' }, link: { id: '527', why: { en: 'Another Little Mister. That one stays in his room and reads the paper.', 'pt-BR': 'Outro Pequeno Senhor. Esse fica no quarto, lendo jornal.' } }, cls: 'euclid', author: 'Salman Corbette', route: '/scp/920', site: null, signal: { en: 'SIGNAL: a green dot on a satellite photo, still walking', 'pt-BR': 'SINAL: um ponto verde na foto do satélite, ainda andando' }, hook: { en: 'He is kind, he is on his way, and whoever goes along gets lost too.', 'pt-BR': 'Ele é gentil, está a caminho, e quem vai junto se perde também.' } },
  room: { floor: 'near', act: x('Walk Mr. Lost to Hall 4', 'Leve o Sr. Perdido à Ala 4'), line: x('A friendly man who never arrives, and a corridor that goes straight ahead', 'Um homem simpático que nunca chega, e um corredor que vai reto') },
  care: {},
}
