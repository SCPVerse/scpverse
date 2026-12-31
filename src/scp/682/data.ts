// SCP-682: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '682',
    name: { en: 'Hard-to-Destroy Reptile', 'pt-BR': 'O Réptil Difícil de Destruir' },
    link: { id: '079', why: { en: 'They talked once. The computer still asks about it.', 'pt-BR': 'Os dois já conversaram. O computador ainda pergunta por ele.' } },
    cls: 'keter',
    author: 'Dr Gears & Epic Phail Spy',
    route: '/scp/682',
    site: null,
    loc: [-3.4, -60.1],
    signal: { en: 'SIGNAL: acid tank level falling, something is climbing', 'pt-BR': 'SINAL: nível do tanque de ácido caindo, alguma coisa está subindo' },
    hook: { en: 'With 87% of its body gone, it still moved and spoke.', 'pt-BR': 'Com 87% do corpo destruído, ele ainda andava e falava.' },
  },
  room: { floor: 'keter', act: x('Suggest a test', 'Proponha um teste'), line: x('Take something from the bench. It adapts', 'Pegue algo da bancada. Ele se adapta') },
  care: { stop: ['bodies', 'horror', 'loud'], line: ['death'] },
}
