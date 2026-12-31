// SCP-3740: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '3740', name: { en: 'God is Dumb', 'pt-BR': 'Deus é Bobo' }, link: { id: '2006', why: { en: 'Another one everybody has to act for. There, the trick is to look scared.', 'pt-BR': 'Outro para quem todos precisam atuar. Lá, o jeito é parecer com medo.' } }, cls: 'keter', author: 'djkaktus', route: '/scp/3740', site: null, loc: [37.1, 37.4], signal: { en: 'SIGNAL: a very loud voice thanking somebody for a coin', 'pt-BR': 'SINAL: uma voz enorme agradecendo por uma moeda' }, hook: { en: 'A real god of the wind who believes anything. Do not beat him.', 'pt-BR': 'Um deus do vento de verdade que acredita em tudo. Não ganhe dele.' } },
  room: { floor: 'keter', act: x('Walk in like a god', 'Entre como se fosse divindade'), line: x('A god of the wind who believes anything. Do not beat him', 'Um deus do vento que acredita em tudo. Não ganhe dele') },
  care: {},
}
