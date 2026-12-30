import './f999.css'
import { shapes, wobble } from '../pages/scp999-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An orange slime of 54 kilos that behaves like a very happy dog. Touching it brings joy at once, and it seems to take a special interest in whoever is sad or hurt.', 'Uma gosma laranja de 54 quilos que age como um cachorro muito feliz. Encostar nele dá alegria na hora, e ele parece ter um interesse especial por quem está triste ou machucado.'),
  lay: 'full',
  at: '100% 100%',
  ours: x('On this page, the chart, names such as Blanket, Shield, Scarf and Boat, the drawings, the face, the look of the pen and the wording of the two doctors’ notes are SCPVerse creations. The file speaks of a special interest in people who are sad or hurt; that it sits down beside them is our picture of it. It does not say how SCP-999 carries people either. In the game, the drawing, the sounds and the scenes are ours.', 'Nesta página, o quadro, nomes como Cobertor, Escudo, Cachecol e Barco, os desenhos, o rosto, a aparência do cercado e as palavras dos dois recados de doutor são criação do SCPVerse. A ficha fala de um interesse especial por quem está triste ou machucado; que ele se senta ao lado é o nosso jeito de desenhar isso. Ela também não diz como o SCP-999 carrega as pessoas. No jogo, o desenho, os sons e as cenas são nossos.'),
  page: {
    down: x('Scroll down to learn its shapes', 'Role para aprender as formas dele'),
    body: shapes,
    mount: wobble,
    end: {
      h: x('Are you on a break?', 'Você está de folga?'),
      p: x('Then you may go in. Speak gently.', 'Então pode entrar. Fale com calma.'),
      play: x('Someone in the corridor is sad, and it has already noticed.', 'Tem alguém triste no corredor, e ele já percebeu.'),
      tape: x('Almost every tape ends badly. This one doesn’t.', 'Quase toda fita acaba mal. Esta não.'),
    },
  },
}
