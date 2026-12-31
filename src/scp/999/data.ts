// SCP-999: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '999',
    name: { en: 'The Tickle Monster', 'pt-BR': 'O Monstro das Cócegas' },
    link: { id: '914', why: { en: 'From the kindest file to the most curious one.', 'pt-BR': 'Da ficha mais gentil para a mais curiosa.' } },
    cls: 'safe',
    author: 'ProfSnider',
    route: '/scp/999',
    site: null,
    loc: [44.2, -72.6],
    signal: { en: 'SIGNAL: loud gurgling, staff laughing on every channel', 'pt-BR': 'SINAL: gorgolejos altos, funcionários rindo em todos os canais' },
    hook: {
      en: '54 kg of orange slime. The containment rule: play with it.',
      'pt-BR': '54 kg de gosma laranja. A regra de contenção é brincar.',
    },
  },
  room: { floor: 'near', act: x('Tickle it', 'Faça cócegas nele'), line: x('A kind orange slime who likes sad people best', 'Uma gosma laranja e gentil que prefere gente triste') },
  care: { line: ['death'] },
}
