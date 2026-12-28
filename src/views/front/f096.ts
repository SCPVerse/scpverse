import './f096.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A pale, very tall figure, calm almost all day. If anyone sees his face, even in a photo, he runs to that person, wherever they are.', 'Uma figura pálida e muito alta, calma quase o dia todo. Se alguém vê o rosto dele, mesmo numa foto, ele corre até essa pessoa, onde ela estiver.'),
  act: x('Find out who saw his face', 'Descubra quem viu o rosto'),
  lay: 'full',
  at: '50% 50%',
}
