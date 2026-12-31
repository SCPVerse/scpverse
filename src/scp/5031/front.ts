import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Something that stops existing while anybody looks straight at it. Only its shadow stays. The old file calls it a mindless killer and says nothing else.', 'Uma coisa que deixa de existir enquanto alguém olha direto para ela. Só a sombra continua lá. A ficha antiga diz que é um assassino irracional, e mais nada.'),
  ours: x('The letters, what you do here and how it ends are SCPVerse creations. The article has darker tests that this page only hints at.', 'As cartas, o que você faz aqui e o jeito como acaba são criação do SCPVerse. O artigo tem testes mais pesados, que esta página só sugere.'),
  lay: 'left',
  at: '100% 50%',
}
