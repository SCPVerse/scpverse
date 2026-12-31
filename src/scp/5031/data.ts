// SCP-5031: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '5031',
    name: { en: 'Yet Another Murder Monster', 'pt-BR': 'Só Mais Um Monstro Assassino' },
    link: { id: '2006', why: { en: 'Both only needed somebody to pay attention.', 'pt-BR': 'Os dois só precisavam de alguém que prestasse atenção.' } },
    cls: 'keter',
    author: 'PeppersGhost',
    route: '/scp/5031',
    site: null,
    loc: [58.6, -125.2],
    signal: { en: 'SIGNAL: an empty cell, and a smell of burnt onions', 'pt-BR': 'SINAL: uma cela vazia, e cheiro de cebola queimada' },
    hook: { en: 'It vanishes when you look. Somebody taught it to cook.', 'pt-BR': 'Some quando você olha. Alguém o ensinou a cozinhar.' },
  },
  room: { floor: 'keter', act: x('Pass something through the hatch', 'Passe alguma coisa pela portinhola'), line: x('A cell with a shadow in it, and a diary of those who feed it', 'Uma cela com uma sombra dentro, e o diário de quem cuida dela') },
  care: { line: ['horror'] },
}
