import './f2256.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Animals more than a kilometre tall that walked on the surface of the sea. Almost nobody could see one, or remember it later.', 'Animais com mais de um quilômetro de altura que andavam em cima do mar. Quase ninguém conseguia ver um deles, nem lembrar depois.'),
  ours: x('The woman on the beach, the mornings of April 2004 and what you see there are SCPVerse creations. Some things differ from the article. Maikiti and its beliefs were invented by the author of the article.', 'A pesquisadora da praia, as manhãs de abril de 2004 e o que você vê ali são criação do SCPVerse. Algumas coisas são diferentes da ficha. Maikiti e as suas crenças foram inventadas pelo autor da ficha.'),
  lay: 'left',
  at: '40% 20%',
}
