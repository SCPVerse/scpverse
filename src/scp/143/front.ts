import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Three hundred trees that look like cherry trees. Their petals cut like razors, and twice a year they all come down.', 'Trezentas árvores que parecem cerejeiras. As pétalas cortam feito navalha, e duas vezes por ano caem todas.'),
  ours: x('Okabe, the shelter, the tools and the work you do there are SCPVerse creations. The file says little about what the petals are for.', 'A Okabe, o abrigo, as ferramentas e o trabalho que você faz ali são criação do SCPVerse. A ficha diz pouco sobre para que servem as pétalas.'),
  lay: 'wide',
  at: '50% 50%',
}
