// SCP-173: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '173',
    name: { en: 'The Sculpture', 'pt-BR': 'A Escultura' },
    link: { id: '096', why: { en: 'Another one ruled by who looks at it.', 'pt-BR': 'Outro que obedece a quem olha.' } },
    cls: 'euclid',
    author: 'Moto42',
    route: '/scp/173',
    site: 's19',
    hook: {
      en: 'Two people must keep watching. If both blink, it moves.',
      'pt-BR': 'Duas pessoas vigiam sem parar. Se ambas piscarem, ela se move.',
    },
  },
  room: { floor: 'far', act: x('Do not blink', 'Não pisque'), line: x('Keep your eyes on the statue. Blink and it comes closer', 'Fique de olho na estátua. Se piscar, ela chega mais perto') },
  care: { stop: ['dolls', 'horror', 'chase', 'flashes'], line: ['death'] },
}
