// SCP-500: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '500', name: { en: 'Panacea', 'pt-BR': 'Panaceia' }, link: { id: '914', why: { en: 'One of these pills went into that machine.', 'pt-BR': 'Um destes comprimidos entrou naquela máquina.' } }, cls: 'safe', author: 'snorlison', route: '/scp/500', site: null, loc: [47.6, 7.6], signal: { en: 'SIGNAL: something small, rattling in a plastic jar', 'pt-BR': 'SINAL: alguma coisa miúda batendo num pote de plástico' }, hook: { en: 'Forty-seven pills left. Each one cures everything.', 'pt-BR': 'Restam 47 comprimidos. Cada um cura tudo.' } },
  room: { floor: 'near', act: x('Count them in fives', 'Conte de cinco em cinco'), line: x('A jar that cures any disease. Somebody has to check how many are left', 'Um pote que cura qualquer doença. Alguém precisa conferir quantos restam') },
  care: { line: ['illness'] },
}
