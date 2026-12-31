import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A sack of potatoes that goes on weighing about 45 kilos, however many are taken out. The inside is bigger than a building, and people have gone in.', 'Um saco de batatas que continua pesando uns 45 quilos, por mais que se tire. Por dentro ele é maior que um prédio, e já entrou gente.'),
  ours: x('Zuleide, the kitchen, what you do and what happens are SCPVerse creations. Some things differ from the file.', 'Zuleide, a cozinha, o que você faz e o que acontece são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'card',
  words: true,
}
