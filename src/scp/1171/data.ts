// SCP-1171: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '1171',
    name: { en: 'Humans Go Home', 'pt-BR': 'Humanos, Vão Embora' },
    link: { id: '294', why: { en: 'After the neighbour, you will need a drink.', 'pt-BR': 'Depois desse vizinho, você vai querer beber alguma coisa.' } },
    cls: 'euclid',
    author: 'DrEverettMann',
    route: '/scp/1171',
    site: null,
    loc: [-24.9, 146.5],
    place: { en: 'A house in Queensland, Australia', 'pt-BR': 'Uma casa em Queensland, Austrália' },
    signal: { en: 'SIGNAL: writing on a fogged window, nobody on the other side', 'pt-BR': 'SINAL: escrita num vidro embaçado, sem ninguém do outro lado' },
    hook: { en: 'He writes on the fogged window. He cannot stand humans.', 'pt-BR': 'Ele escreve no vidro embaçado. E não suporta humanos.' },
  },
  room: { floor: 'near', act: x('Write on the glass', 'Escreva no vidro'), line: x('Write on a fogged window to someone who hates humans', 'Escreva no vidro embaçado para alguém que odeia humanos') },
  care: {},
}
