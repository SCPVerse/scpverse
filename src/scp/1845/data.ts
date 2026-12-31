// SCP-1845: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1845', name: { en: 'Animal Kingdom', 'pt-BR': 'Reino Animal' }, link: { id: '1867', why: { en: 'Another animal who is quite sure of his noble title.', 'pt-BR': 'Outro bicho muito seguro do seu título de nobreza.' } }, cls: 'safe', author: 'Smapti', route: '/scp/1845', site: null, signal: { en: 'SIGNAL: a keyboard being used by a fox, inside a closed forest', 'pt-BR': 'SINAL: um teclado sendo usado por uma raposa, dentro de uma floresta fechada' }, hook: { en: 'A fox who says he is king, locked in a forest with his court of animals. He asks for things on a keyboard. Ask in his name.', 'pt-BR': 'Uma raposa que se diz rei, presa numa floresta com a sua corte de bichos. Ela faz pedidos pelo teclado. Peça em nome dela.' } },
  room: { floor: 'near', act: x('Ask in the king’s name', 'Peça em nome do rei'), line: x('A closed forest where a fox who says he is king asks for things on a keyboard', 'Uma floresta fechada onde uma raposa que se diz rei faz pedidos pelo teclado') },
  care: { line: ['war', 'death'] },
}
