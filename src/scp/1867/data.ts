// SCP-1867: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1867', name: { en: 'A Gentleman', 'pt-BR': 'Um Cavalheiro' }, link: { id: '662', why: { en: 'Another one with perfect manners. This one also listens.', 'pt-BR': 'Outro de modos impecáveis. Este também sabe ouvir.' } }, cls: 'safe', label: 'Anomalous Organism', author: 'Djoric', route: '/scp/1867', site: null, loc: [51.9, -1.4], signal: { en: 'SIGNAL: a very polite voice in an empty room', 'pt-BR': 'SINAL: voz muito educada numa sala vazia' }, hook: { en: 'A sea slug, 11.7 cm long. It says it is a lord.', 'pt-BR': 'Uma lesma-do-mar de 11,7 cm. Ela diz que é um lorde.' } },
  room: { floor: 'near', act: x('Pull up a chair and listen', 'Puxe a cadeira e escute'), line: x('He tells an expedition. The drawers of vault 16 tell the rest', 'Ele conta uma expedição. As gavetas do cofre 16 contam o resto') },
  care: {},
}
