// SCP-914: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '914',
    name: { en: 'The Clockworks', 'pt-BR': 'A Máquina de Engrenagens' },
    link: { id: '999', why: { en: 'What comes out here can be kind too.', 'pt-BR': 'Nem tudo que a Fundação guarda faz mal.' } },
    cls: 'safe',
    author: 'Dr Gears',
    route: '/scp/914',
    site: null,
    loc: [51.2, 12.4],
    signal: { en: 'SIGNAL: ticking behind the wall, no electric source', 'pt-BR': 'SINAL: tique-taque atrás da parede, sem fonte elétrica' },
    hook: {
      en: 'Over eight million moving parts. Not one is electronic.',
      'pt-BR': 'Mais de oito milhões de peças móveis. Nenhuma é eletrônica.',
    },
  },
  room: { floor: 'near', act: x('Wind up the machine', 'Dê corda na máquina'), line: x('Put a thing in the machine, choose a setting, see what comes out', 'Ponha uma coisa na máquina, escolha o ajuste, veja o que sai') },
  care: { line: ['death'] },
}
