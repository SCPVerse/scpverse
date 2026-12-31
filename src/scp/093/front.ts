import './front.css'
import { run, sheet } from './end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A red stone disc that changes colour in each person’s hand. Whoever holds it can walk through a mirror and come out in an empty country.', 'Um disco de pedra vermelha que muda de cor na mão de cada pessoa. Quem o segura consegue atravessar um espelho e sair num país vazio.'),
  ours: x('On this page, the sheet with two columns, the drawings, the control in the lift and the wording are SCPVerse creations. The lines people say and the papers they find are reworded and shortened from the file and from its test records, by NekoChris. In the game, Control’s lines, the questions, the slips of paper and some moments of the trip are ours, and the tests are shorter.', 'Nesta página, a folha de duas colunas, os desenhos, o controle do elevador e as palavras são criação do SCPVerse. As falas e os papéis achados são da ficha e dos registros de teste, de NekoChris, reescritos e encurtados. No jogo, as falas do Controle, as perguntas, os papéis datilografados e alguns momentos da viagem são nossos, e os testes são mais curtos.'),
  lay: 'card',
  page: {
    down: x('Scroll down to check the five recordings', 'Role para conferir as cinco gravações'),
    body: sheet,
    mount: run,
    end: {
      h: x('What colour does it turn in your hand?', 'Que cor ele toma na sua mão?'),
      p: x('Clip the rope on first.', 'Prenda a corda antes.'),
      play: x('Four colours, and three hundred metres of rope.', 'Quatro cores, e trezentos metros de corda.'),
      tape: x('The disc on the loose, looking for a mirror.', 'O disco solto, à procura de um espelho.'),
    },
  },
}
