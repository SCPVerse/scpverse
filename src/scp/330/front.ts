import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A bowl of sweets with a note on it: take no more than two. The note does not come off, and nobody manages not to read it.', 'Uma tigela de doces com um bilhete: não pegue mais de dois. O bilhete não sai dali, e ninguém consegue deixar de ler.'),
  lay: 'left',
  at: '45% 50%',
  words: true,
  ours: x('The picture is from our game: the drawing of the sweets, the wrappers, the gloved hands, the napkin and the handwriting are SCPVerse creations. The steel bowl and the note taped to it are in the original.', 'A imagem é do nosso jogo: o desenho dos doces, dos papéis, das mãos de luva, do guardanapo e da letra é criação do SCPVerse. A tigela de aço e o bilhete colado nela estão no original.'),
  // the third sweet is what the game is about: its price is told there, and not here
  file: {
    about: [
      x('A small round steel bowl with sweets in it, each in its own wrapper. How many there are changes. A handwritten note taped to the side asks people to take no more than two.', 'Uma tigela redonda de aço, pequena, com doces embrulhados um a um. A quantidade muda. Um bilhete escrito à mão, colado do lado, pede que ninguém pegue mais de dois.'),
      x('The note cannot be removed or covered, and nobody manages not to read it. After 24 hours the count goes back to zero.', 'O bilhete não sai, não dá para cobrir, e ninguém consegue deixar de ler. Depois de 24 horas a conta volta ao zero.'),
    ],
    contain: [
      x('Secure storage. Level 2 clearance to reach the bowl or anything in it. When it is not being tested it stays in Dr. Kondraki’s office.', 'Guardada em local seguro. É preciso nível 2 para chegar à tigela ou ao que há nela. Fora dos testes, fica na sala do Dr. Kondraki.'),
      x('No more than two sweets come out at any time, except in exposure tests.', 'Não se tiram mais de dois doces por vez, a não ser nos testes de exposição.'),
    ],
  },
}
