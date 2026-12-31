// SCP-035: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '035', name: { en: 'Possessive Mask', 'pt-BR': 'A Máscara Possessiva' }, link: { id: '682', why: { en: 'One of the creatures the mask has shown an interest in.', 'pt-BR': 'Uma das criaturas que já interessaram à máscara.' } }, cls: 'keter', author: 'Kain Pathos Crow', route: '/scp/035', site: null, loc: [45.4, 12.3], signal: { en: 'SIGNAL: a whisper, and a needle that does not move', 'pt-BR': 'SINAL: um sussurro, e uma agulha que não mexe' }, hook: { en: 'A porcelain mask that is lovely to talk to. It only ever asks for one small thing.', 'pt-BR': 'Uma máscara de porcelana ótima de conversa. Ela só pede uma coisinha de cada vez.' } },
  room: { floor: 'keter', act: x('Talk to the mask', 'Converse com a máscara'), line: x('It is kind, it is clever, and it asks for one small thing. One step back shows the whole room', 'Ela é gentil, inteligente e pede uma coisinha. Um passo para trás mostra a sala inteira') },
  care: { line: ['manipulation', 'blood'] },
}
