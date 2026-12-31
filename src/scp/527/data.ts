// SCP-527: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '527', name: { en: 'Mr. Fish', 'pt-BR': 'Sr. Peixe' }, link: { id: '507', why: { en: 'Another ordinary man at Site-19 with a single problem. That one vanishes.', 'pt-BR': 'Outro homem comum do Site-19, com um problema só. Esse some.' } }, cls: 'euclid', author: 'djkaktus', route: '/scp/527', site: 's19', signal: { en: 'SIGNAL: a newspaper page turning, and slippers', 'pt-BR': 'SINAL: uma página de jornal virando, e chinelos' }, hook: { en: 'A man with the head of a fish. He says there is nothing else to it.', 'pt-BR': 'Um homem com cabeça de peixe. Ele diz que é só isso.' } },
  room: { floor: 'near', act: x('Lower his newspaper', 'Baixe o jornal dele'), line: x('A man with a fish’s head, in a room where everything has a question tag', 'Um homem com cabeça de peixe, num quarto em que tudo tem etiqueta de pergunta') },
  care: {},
}
