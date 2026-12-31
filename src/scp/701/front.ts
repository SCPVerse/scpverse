import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A revenge play from 1640, with no known author. Sometimes, before a performance, the cast starts to say another text, all together, and swears it was always so.', 'Uma peça de vingança de 1640, sem autor conhecido. Às vezes, antes da apresentação, o elenco passa a dizer outro texto, todos juntos, e jura que sempre foi assim.'),
  ours: x('Zulmira, Breno, Heitor, the theatre, every verse and what happens to the play here are SCPVerse creations. The file says only that cast and crew do not notice the change.', 'Zulmira, Breno, Heitor, o teatro, todos os versos e o que acontece com a peça aqui são criação do SCPVerse. A ficha só diz que elenco e equipe não percebem a mudança.'),
  lay: 'wide',
  at: '50% 70%',
}
