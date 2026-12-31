import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Animals with no eyes that hunt in a pack. They call people in the voices of earlier victims, nearly always asking for help, and no instrument can tell the difference.', 'Animais sem olhos que caçam em matilha. Eles chamam as pessoas com a voz de vítimas anteriores, quase sempre pedindo socorro, e nenhum aparelho nota a diferença.'),
  ours: x('The people, what they say and what happens that night are SCPVerse’s. The file says that nothing can tell the voices apart; the ways of doing it here are ours.', 'As pessoas, as falas e o que acontece nessa noite são do SCPVerse. A ficha diz que nada separa uma voz da outra; os jeitos de fazer isso aqui são nossos.'),
  lay: 'full',
}
