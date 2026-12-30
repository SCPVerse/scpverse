import './f2800.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Daniel MacIntyre is part cactus. He grows spines when he wants, feeds on light, talks to potted cacti and feels better when he can help somebody.', 'Daniel MacIntyre é parte cacto. Ele solta espinhos quando quer, se alimenta de luz, conversa com cactos em vasos e fica melhor quando pode ajudar alguém.'),
  ours: x('Rute, the break room, what happens there and the ending are SCPVerse creations. Some rules here are ours, and other things come from the file.', 'A Rute, a copa, o que acontece ali e o fim são criação do SCPVerse. Algumas regras aqui são nossas, e outras coisas vêm da ficha.'),
  lay: 'card',
  at: '40% 50%',
}
