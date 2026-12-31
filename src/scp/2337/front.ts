import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A little field bird who thinks and talks. Nothing he says comes out below 90 decibels, and he does not know it.', 'Um passarinho do campo que pensa e fala. Nada do que ele diz sai abaixo de 90 decibéis, e ele não sabe disso.'),
  ours: x('Everything he says here, what you do with him, the people around him and the ending are SCPVerse creations. Some things differ from the article.', 'Tudo o que ele diz aqui, o que você faz com ele, as pessoas em volta e o fim são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'wide',
  at: '50% 60%',
}
