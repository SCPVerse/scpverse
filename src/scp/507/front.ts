import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A man who now and then vanishes into another version of the world. He does not choose when or where, and only what he has on him goes along. He never tells anyone his name.', 'Um homem que de vez em quando some para outra versão do mundo. Ele não escolhe quando nem para onde, e só leva o que está com ele. O próprio nome ele não conta.'),
  ours: x('The cafeteria, what he says, the places he tells about and how it ends are SCPVerse creations. Some things come from the article and from “Document 507-3B”, by the same author.', 'O refeitório, as falas, os lugares que ele conta e o jeito como acaba são criação do SCPVerse. Algumas coisas vêm da ficha e do “Document 507-3B”, do mesmo autor.'),
  lay: 'side',
  at: '40% 50%',
  words: true,
}
