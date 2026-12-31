import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A man people feel like walking with, who can never get anywhere on purpose. Whoever tries to take him there, or only walks along with him, gets lost as well.', 'Um homem que dá vontade de acompanhar e que nunca consegue chegar de propósito a lugar nenhum. Quem tenta levá-lo, ou só anda junto com ele, se perde também.'),
  ours: x('Where you try to take him, the places on the way, what everybody says and the ending are SCPVerse creations.', 'O destino para onde você tenta levá-lo, os lugares do caminho, as falas e o fim são criação do SCPVerse.'),
  lay: 'wide',
  at: '50% 30%',
  words: true,
}
