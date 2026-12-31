// SCP-087: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '087',
    name: { en: 'The Stairwell', 'pt-BR': 'A Escadaria' },
    link: { id: '3008', why: { en: 'Another place that does not end.', 'pt-BR': 'Outro lugar que não acaba.' } },
    cls: 'euclid',
    author: 'Zaeyde',
    route: '/scp/087',
    site: null,
    loc: [44.1, -72.6],
    place: { en: 'A university campus, address withheld', 'pt-BR': 'Um campus universitário, endereço ocultado' },
    hook: {
      en: 'A child cries 200 metres down. You never get closer.',
      'pt-BR': 'Uma criança chora 200 metros abaixo. Você nunca chega mais perto.',
    },
  },
  room: { floor: 'far', act: x('Go down the stairs', 'Desça a escada'), line: x('Go down a staircase that does not end, with a lamp that does', 'Desça uma escada que não acaba, com uma lâmpada que acaba') },
  care: { stop: ['horror', 'dark', 'child', 'chase'] },
}
