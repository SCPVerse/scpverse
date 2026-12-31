// SCP-2521: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '2521',
    name: { en: '●●|●●●●●|●●|●', 'pt-BR': '●●|●●●●●|●●|●' },
    link: { id: '055', why: { en: 'Another file that fights being read.', 'pt-BR': 'Outra ficha que não quer ser lida.' } },
    cls: 'keter',
    author: 'LurkD',
    route: '/scp/2521',
    site: null,
    loc: [-12.5, 96.8],
    signal: { en: 'SIGNAL: ●●|●●●●●|●●|●', 'pt-BR': 'SINAL: ●●|●●●●●|●●|●' },
    hook: { en: 'Write about it and it takes the page. Say it, and it takes you.', 'pt-BR': 'Escreva sobre ele e ele leva a página. Fale, e ele leva você.' },
  },
  room: { floor: 'keter', act: x('●●|●●●●●|●●|●', '●●|●●●●●|●●|●'), line: x('A file with no words, for a good reason', 'Uma ficha sem palavras, por um bom motivo') },
  care: {},
}
