import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A square hole in the desert, with no bottom that anybody has found. Now and then things shoot up out of it: coins, maps and photographs of worlds that are not ours.', 'Um buraco quadrado no deserto, sem fundo conhecido. De vez em quando sobem coisas lá de dentro: moedas, mapas e fotos de mundos que não são o nosso.'),
  ours: x('The night cataloguer, the labels, most of what comes up and the ending are SCPVerse creations. The hole and many of the objects are in the file.', 'Quem cataloga à noite, as etiquetas, a maior parte do que sobe e o fim são nossos. O buraco e muitos dos objetos estão na ficha.'),
  lay: 'full',
  at: '50% 50%',
  words: true,
}
