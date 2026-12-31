// SCP-093: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '093',
    name: { en: 'Red Sea Object', 'pt-BR': 'Objeto do Mar Vermelho' },
    link: { id: '3001', why: { en: 'Another place you may fall into.', 'pt-BR': 'Outro lugar em que se pode cair.' } },
    cls: 'euclid',
    author: 'Unknown author, rewritten by NekoChris',
    route: '/scp/093',
    site: null,
    loc: [20.3, 38.5],
    signal: { en: 'SIGNAL: a mirror with no glass in it', 'pt-BR': 'SINAL: um espelho sem vidro dentro' },
    hook: { en: 'A disc that turns any mirror into a door.', 'pt-BR': 'Um disco que transforma qualquer espelho em porta.' },
  },
  room: { floor: 'far', act: x('Hold the disc', 'Segure o disco'), line: x('The colour depends on who holds it. So does the place', 'A cor depende de quem segura. O lugar também') },
  care: { stop: ['horror', 'closed', 'child'], line: ['death'] },
}
