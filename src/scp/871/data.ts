// SCP-871: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '871', name: { en: 'Self-Replacing Cake', 'pt-BR': 'O Bolo que Volta' }, link: { id: '348', why: { en: 'Another meal that nobody cooked.', 'pt-BR': 'Outra comida que ninguém fez.' } }, cls: 'keter', author: 'Seibai', route: '/scp/871', site: null, loc: [52.2, 11.6], signal: { en: 'SIGNAL: smell of fresh cake in a locked cell', 'pt-BR': 'SINAL: cheiro de bolo fresco numa cela trancada' }, hook: { en: 'Leave over a tenth of the cake. Tomorrow there are two.', 'pt-BR': 'Sobrou mais de um décimo do bolo. Amanhã são dois.' } },
  room: { floor: 'near', act: x('Cut today’s cake', 'Corte o bolo de hoje'), line: x('The crew has to finish it before the door opens. Tomorrow there is another one', 'A equipe precisa acabar com ele antes de a porta abrir. Amanhã tem outro') },
  care: { line: ['death'] },
}
