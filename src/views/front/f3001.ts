import './f3001.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A place that almost does not exist, with no light and no ground. A man fell in by accident, and whatever stays there fades little by little.', 'Um lugar que quase não existe, sem luz e sem chão. Um homem caiu lá por acidente, e o que fica ali vai sumindo aos poucos.'),
  lay: 'card',
  at: '50% 50%',
  words: true,
}
