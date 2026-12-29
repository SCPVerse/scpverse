import './f1845.css'
import { bagEnd } from '../pages/scp1845-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A fox who says he is king, locked in a closed forest with his court of animals. On a keyboard, he bargains with those who hold him.', 'Uma raposa que se diz rei, presa numa floresta fechada com a sua corte de bichos. Pelo teclado, ela negocia com quem a prendeu.'),
  act: x('Ask in the king’s name', 'Peça em nome do rei'),
  lay: 'side',
  at: '30% 50%',
  words: true,
  ours: x('The picture is from our game: the words on the screen, the red cape and the place where each animal lies are SCPVerse creations. The name and the titles are in the original.', 'A imagem é do nosso jogo: as palavras na tela, a capa vermelha e o lugar onde cada bicho está são criação do SCPVerse. O nome e os títulos estão no original.'),
  file: {
    about: [
      x('A male red fox with an intelligence close to human. He says he is Eugenio the Second, King of the Forest. In his court the duck is a noble and the tiger is a serf.', 'Uma raposa-vermelha macho, com inteligência próxima à de uma pessoa. Diz ser Eugênio II, Rei da Floresta. Na corte dele, o pato é nobre e o tigre é servo.'),
      x('He cannot speak, but he reads and writes. He always says “we”, as kings do. When they were free, his animals were at war with another army of animals, and people died.', 'Ele não fala, mas lê e escreve. Diz sempre “nós”, como os reis. Quando estavam soltos, os bichos dele guerreavam com outro exército de bichos, e morreram pessoas.'),
    ],
    contain: [
      x('They live in a habitat closed on every side, made like a North American rainforest. A keyboard and a screen stand near the fox’s den. The director decides each of his requests, one at a time.', 'Vivem num viveiro todo fechado, que imita uma floresta úmida da América do Norte. Perto da toca da raposa há um teclado e uma tela. O diretor decide cada pedido dela, um por um.'),
    ],
  },
  page: {
    down: x('Scroll down to open the king’s suitcase', 'Role para abrir a mala do rei'),
    wear: (ctx) => void bagEnd(ctx),
    end: { h: x('The king has a request', 'O rei tem um pedido'), play: x('Write to the director in his name, on the keyboard.', 'Escreva ao diretor em nome dele, no teclado.') },
  },
}
