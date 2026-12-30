import './f2295.css'
import { dress } from '../prova/pvfimurso'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A patchwork teddy bear. When somebody near it has a badly hurt organ, it gets up and sews a new one out of cloth, and it works.', 'Um urso de pelúcia feito de retalhos. Quando alguém por perto tem um órgão muito ferido, ele se levanta e costura outro de pano, e funciona.'),
  ours: x('The ward, the people in it, what you do there and what happens are SCPVerse creations, put together from separate tests in the file.', 'A enfermaria, as pessoas dela, o que você faz ali e o que acontece são criação do SCPVerse, montados a partir de testes separados da ficha.'),
  lay: 'card',
  at: '60% 100%',
  page: {
    down: x('Scroll down to read the story on the patchwork', 'Role para ler a história nos retalhos'),
    wear: ({ root, L, onEnd }) => onEnd(dress(root, L).off),
    end: { h: x('There is a corner to tear', 'Tem um canto para rasgar'), play: x('Tear the page, and the bear gets up to mend it.', 'Rasgue a página, e o urso se levanta para consertar.'), tape: x('A short film. You only watch.', 'Um filme curto. É só assistir.') },
  },
}
