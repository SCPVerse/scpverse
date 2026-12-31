import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A small jar of red pills. One of them cures every disease a person has within two hours. Nobody has managed to make more, so each one that leaves is written down.', 'Um potinho de comprimidos vermelhos. Um deles cura todas as doenças da pessoa em até duas horas. Ninguém conseguiu fabricar mais, então cada um que sai é anotado.'),
  ours: x('The keeper, the things on the desk, what happens during the count and the number you start from are SCPVerse creations. The story in the book, from 54 to 47, comes from the file.', 'A guardiã, as coisas da mesa, o que acontece na contagem e o número de onde você começa são criação do SCPVerse. A história do livro, de 54 a 47, vem da ficha.'),
  lay: 'card',
}
