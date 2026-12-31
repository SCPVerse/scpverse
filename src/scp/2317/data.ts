// SCP-2317: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '2317',
    name: { en: 'A Door to Another World', 'pt-BR': 'Uma Porta para Outro Mundo' },
    link: { id: '055', why: { en: 'Another file that is not telling you everything.', 'pt-BR': 'Outra ficha que não está contando tudo.' } },
    cls: 'keter',
    author: 'DrClef',
    route: '/scp/2317',
    site: null,
    loc: [41.3, -101.7],
    signal: { en: 'SIGNAL: a door standing by itself in the middle of a room', 'pt-BR': 'SINAL: uma porta em pé, sozinha, no meio de uma sala' },
    hook: { en: 'Only a basement door, according to your badge.', 'pt-BR': 'Só uma porta de porão, segundo o seu crachá.' },
  },
  room: { floor: 'keter', act: x('Swipe a badge', 'Passe um crachá'), line: x('One file, six levels. Each one says the last was a lie', 'Uma ficha, seis níveis. Cada um diz que o anterior mentia') },
  care: { stop: ['horror'], line: ['death'] },
}
