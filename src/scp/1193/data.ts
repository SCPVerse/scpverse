// SCP-1193: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1193', name: { en: 'Buried Giant', 'pt-BR': 'Gigante Enterrado' }, link: { id: '3000', why: { en: 'Another one that is far bigger than the part we can see.', 'pt-BR': 'Outro muito maior do que a parte que dá para ver.' } }, cls: 'safe', author: 'ophite', route: '/scp/1193', site: null, loc: [33.5, -111.9], signal: { en: 'SIGNAL: a yellow telephone ringing under the exchange', 'pt-BR': 'SINAL: um telefone amarelo tocando embaixo da central' }, hook: { en: 'A hand in a basement drain, at least 71 km of arm, and a man on the telephone who thinks you are in charge.', 'pt-BR': 'Uma mão no ralo de um porão, pelo menos 71 km de braço e um homem ao telefone que acha que você manda em alguma coisa.' } },
  room: { floor: 'far', act: x('Answer the yellow telephone', 'Atenda o telefone amarelo'), line: x('A man calls every morning. You can say mm-hm, or keep quiet, and he believes both', 'Um homem liga toda manhã. Você pode dizer aham ou ficar em silêncio, e ele acredita nos dois') },
  care: { line: ['closed', 'sad'] },
}
