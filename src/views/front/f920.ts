import './f920.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A man people feel like walking with, who can never get anywhere on purpose. Whoever tries to take him there, or only walks along with him, gets lost as well.', 'Um homem que dá vontade de acompanhar e que nunca consegue chegar de propósito a lugar nenhum. Quem tenta levá-lo, ou só anda junto com ele, se perde também.'),
  lay: 'wide',
  at: '50% 30%',
  words: true,
}
