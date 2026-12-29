import './f586.css'
import { sheetBack } from '../pages/scp586-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A short piece of pale green metal. Whoever writes a sentence about it gets at least one word wrong: the word that comes out is a real one, and does not belong there.', 'Um pedaço curto de metal verde-claro. Quem escreve uma frase sobre ele erra pelo menos uma palavra: a que sai existe, só não cabe ali.'),
  lay: 'left',
  at: '72% 50%',
  words: true,
  ours: x('The storekeeper, the storeroom, the things on the shelf, the sentences, the pencil line and the ending are SCPVerse creations. So are the pipe shape, the hole, the ringing, seeing through it, and where the box stands.', 'A almoxarife, o depósito, as coisas da prateleira, as frases, o risco e o fim são criação do SCPVerse. Também são nossos o formato de cano, o frio, as duas pontas abertas, o oco e o canto onde fica a caixa.'),
  file: {
    about: [
      x('A short, bent piece of pale green metal. Whoever writes a sentence about it gets at least one word wrong. The word that comes out is a real one, and has no business being there.', 'Um pedaço curto e torto de metal verde-claro. Quem escreve uma frase sobre ele erra pelo menos uma palavra. A que sai existe, só não cabe ali.'),
      x('What counts is the subject. Somebody sitting a step away wrote about a fox and a dog, all correct. Somebody else was in another place, had only seen a photograph and had to describe it, and that sentence came out wrong.', 'O que conta é o assunto. Uma pessoa sentada a um passo dali escreveu sobre uma raposa e um cachorro, e saiu tudo certo. Outra estava em outro lugar, só tinha visto uma foto e precisava descrevê-la, e a frase saiu errada.'),
      x('Ten people copied two little words and got them right. Then they used the same two to describe what they had been shown, and all ten got them wrong. In four other languages it was the same.', 'Dez pessoas copiaram duas palavrinhas e acertaram. Depois usaram as mesmas duas para descrever o que tinham visto, e as dez erraram. Em quatro outras línguas foi igual.'),
    ],
    contain: [
      x('It stays in a locked box of its own, in the storeroom. The key is at the main office, and a doctor has to sign for it.', 'Fica numa caixa trancada, só dele, no depósito. A chave está no escritório principal, e só sai com a autorização de um doutor.'),
    ],
  },
  page: {
    down: x('Scroll down to read the back of the sheet', 'Role para ler o verso da folha'),
    wear: (ctx) => ctx.onEnd(sheetBack(ctx)),
    end: { h: x('One line is still blank', 'Falta uma linha'), play: x('Write it yourself, and see which word comes out wrong.', 'Escreva você, e veja qual palavra sai trocada.') },
  },
}
