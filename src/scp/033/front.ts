import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A whole number that mathematics had never noticed. Whatever we built without it, from a sum to a sheet of paper, starts to fail when it gets in.', 'Um número inteiro que a matemática nunca tinha notado. O que fizemos sem ele, de uma conta a uma folha de papel, começa a falhar quando ele entra.'),
  ours: x('The assistant, the things you use, the places and what you do here are SCPVerse creations. Some details come from the file, which never tells the value. Neither do we.', 'A assistente, as coisas que você usa, os lugares e o que você faz aqui são criação do SCPVerse. Alguns detalhes vêm da ficha, que nunca diz o valor. Nós também não.'),
  lay: 'card',
}
