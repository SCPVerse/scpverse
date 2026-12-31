// SCP-330: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '330',
    name: { en: 'Take Only Two', 'pt-BR': 'Pegue só Dois' },
    link: { id: '294', why: { en: 'Another thing that gives you exactly what you ask for.', 'pt-BR': 'Outra coisa que dá exatamente o que você pede.' } },
    cls: 'safe',
    author: 'Dr Kondraki',
    route: '/scp/330',
    site: null,
    loc: [42.4, -71.1],
    signal: { en: 'SIGNAL: a bowl of sweets with nobody watching it', 'pt-BR': 'SINAL: uma tigela de doces sem ninguém tomando conta' },
    hook: { en: 'A bowl of sweets and a note: no more than two.', 'pt-BR': 'Uma tigela de doces e um bilhete: no máximo dois.' },
  },
  room: { floor: 'near', act: x('Take a sweet', 'Pegue um doce'), line: x('A bowl of sweets, a note and nobody around', 'Uma tigela de doces, um bilhete e ninguém por perto') },
  care: { hush: true },
}
