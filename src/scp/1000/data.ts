// SCP-1000: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1000', name: { en: 'Bigfoot', 'pt-BR': 'Pé-grande' }, link: { id: '085', why: { en: 'There, you draw things for somebody who lives on paper. Here, you glue things on top of somebody.', 'pt-BR': 'Lá, a gente desenha coisas para quem vive no papel. Aqui, a gente cola coisas por cima de alguém.' } }, cls: 'keter', author: 'thedeadlymoose', route: '/scp/1000', site: null, loc: [47.8, -123.5], signal: { en: 'SIGNAL: a real photograph has just been given a zip', 'pt-BR': 'SINAL: uma foto verdadeira acaba de ganhar um zíper' }, hook: { en: 'Every real photo of him has to end up looking fake. You do the glueing.', 'pt-BR': 'Toda foto verdadeira dele tem de parecer falsa. Quem cola é você.' } },
  room: { floor: 'keter', act: x('Stick the zip on', 'Cole o zíper'), line: x('The cutting room, where a real photograph is spoiled until it is funny', 'Sala de montagem. Aqui se estraga uma foto verdadeira até ela ficar engraçada') },
  care: { hush: true },
}
