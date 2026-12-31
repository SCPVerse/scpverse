import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A small piece of metal with twelve faces. Shut inside a box, a room or a house, it makes the inside grow, and the outside stays the same.', 'Uma peça pequena de metal, com doze faces. Fechada numa caixa, numa sala ou numa casa, ela faz o lado de dentro crescer, e o de fora continua igual.'),
  ours: x('The caretaker, the things you try, these rooms and what happens in them are SCPVerse creations. In the file the object is never lent. This browser keeps your boxes as you left them.', 'A zeladora, as coisas que você testa, estes cômodos e o que acontece neles são criação do SCPVerse. Na ficha, o objeto nunca é emprestado. Este navegador guarda as suas caixas como você deixou.'),
  lay: 'card',
  words: true,
}
