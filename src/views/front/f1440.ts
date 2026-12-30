import './f1440.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An old man who does not age and cannot stay anywhere. After a few days, whatever people have made starts to break around him, and the people near him come to harm.', 'Um velho que não envelhece e não pode ficar em lugar nenhum. Em poucos dias, o que foi feito por gente começa a quebrar em volta dele, e as pessoas por perto se machucam.'),
  ours: x('The place, the night guard, the card game, what happens at the counter and the four endings are SCPVerse creations. Some points are our reading of the file.', 'O lugar, o vigia, o jogo de cartas, o que acontece no balcão e os quatro finais são criação do SCPVerse. Alguns pontos são leitura nossa da ficha.'),
  lay: 'left',
  at: '56% 50%',
}
