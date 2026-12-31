// SCP-079: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '079',
    name: { en: 'Old AI', 'pt-BR': 'A IA Velha' },
    link: { id: '426', why: { en: 'Another machine with opinions.', 'pt-BR': 'Outra máquina com opinião.' } },
    cls: 'euclid',
    author: 'Unknown Author',
    route: '/scp/079',
    site: null,
    loc: [38.9, -98.4],
    place: { en: 'Site-15', 'pt-BR': 'Site-15' },
    signal: { en: 'SIGNAL: an unplugged computer is asking to go online', 'pt-BR': 'SINAL: um computador fora da rede está pedindo conexão' },
    hook: { en: 'A 1978 computer that hates you, until it forgets.', 'pt-BR': 'Um computador de 1978 que odeia você, até esquecer.' },
  },
  room: { floor: 'near', act: x('Talk to it', 'Converse com ele'), line: x('Talk to a 1978 computer that does not like you', 'Converse com um computador de 1978 que não gosta de você') },
  care: {},
}
