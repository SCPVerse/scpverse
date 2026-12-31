import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A woman who stands near the Sun, with hair more than 34 km long. When something dangerous is coming to Earth, she raises an arm and points at it.', 'Uma mulher que fica perto do Sol, com mais de 34 km de cabelo. Quando alguma coisa perigosa vem para a Terra, ela levanta um braço e aponta.'),
  ours: x('The astronomer, her nights at work and the ending are SCPVerse creations. The Sun is drawn closer to her than it is, and nobody has written down how tall she is. Never look at the real Sun without a proper filter.', 'A astrônoma, as noites de trabalho dela e o fim são criação do SCPVerse. O Sol foi desenhado mais perto dela do que está, e a altura dela a ficha não diz. Nunca olhe para o Sol de verdade sem um filtro próprio.'),
  lay: 'side',
}
