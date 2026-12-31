import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Four old men spend the day in the same roadside diner, from nine to six. If one of them is kept away from the table, people nearby lose all will, eat even metal or fear everything, depending on who is missing.', 'Quatro senhores passam o dia na mesma lanchonete de estrada, das nove às seis. Se um deles é impedido de voltar para a mesa, quem está por perto perde a vontade de tudo, come até metal ou tem medo de tudo, conforme quem falta.'),
  ours: x('Almost everything they say here, their faces, the diner and what happens around them are SCPVerse creations. A day goes by in minutes.', 'Quase tudo o que eles dizem aqui, a cara deles, a lanchonete e o que acontece em volta são criação do SCPVerse. O dia passa em minutos.'),
  lay: 'wide',
  at: '50% 52%',
}
