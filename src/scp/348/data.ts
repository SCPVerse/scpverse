// SCP-348: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '348', name: { en: 'A Gift from Dad', 'pt-BR': 'Um Presente do Papai' }, link: { id: '999', why: { en: 'Another one that is good to have near on a bad day.', 'pt-BR': 'Outro que faz bem ter por perto num dia ruim.' } }, cls: 'safe', author: 'Zyn', route: '/scp/348', site: 's19', signal: { en: 'SIGNAL: smell of soup, no stove on', 'pt-BR': 'SINAL: cheiro de sopa, nenhum fogão aceso' }, hook: { en: 'A bowl that fills with soup when you are unwell.', 'pt-BR': 'Uma tigela que se enche de sopa quando você está mal.' } },
  room: { floor: 'near', act: x('Eat the soup slowly', 'Tome a sopa devagar'), line: x('A bowl fills with soup if something hurts. Sometimes there are words at the bottom', 'Uma tigela se enche de sopa se alguma coisa dói. Às vezes tem um recado no fundo') },
  care: { line: ['sad'] },
}
