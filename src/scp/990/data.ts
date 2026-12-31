// SCP-990: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '990',
    name: { en: 'Dream Man', 'pt-BR': 'O Homem Dentro dos Sonhos' },
    link: { id: '1230', why: { en: 'Another way of dreaming with somebody in charge.', 'pt-BR': 'Outro jeito de sonhar com alguém no comando.' } },
    cls: 'keter',
    author: 'Dave Rapp',
    route: '/scp/990',
    site: null,
    loc: [50.1, 8.7],
    signal: { en: 'SIGNAL: six agents had the same dream last night', 'pt-BR': 'SINAL: seis agentes tiveram o mesmo sonho ontem à noite' },
    hook: { en: 'A man in a suit tells you, asleep, what comes next.', 'pt-BR': 'Um homem de terno conta, no seu sonho, o que vem depois.' },
  },
  room: { floor: 'keter', act: x('Go to sleep', 'Durma'), line: x('One dream a night. He is already sitting there', 'Um sonho por noite. Ele já está sentado lá') },
  care: { line: ['death', 'war'] },
}
